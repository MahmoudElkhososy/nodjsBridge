using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.IO;
using System.Net.Http;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading.Tasks;
using Newtonsoft.Json;
using Saraff.Twain;
using Saraff.Twain.DS;

namespace Snbc.Twain.Proxy
{
    /// <summary>
    /// Virtual TWAIN Data Source that proxies scan requests to a local Node.js service.
    /// Targeted for 32-bit (x86) architecture to ensure compatibility with most TWAIN host applications.
    /// </summary>
    public class SnbcNodeProxyDS : TwainDS
    {
        private readonly HttpClient _httpClient;
        private const string NODE_API_URL = "http://localhost:8080/api/scan";

        public SnbcNodeProxyDS()
        {
            // Set driver identity
            this.Identity.ProductName = "SNBC Node Proxy";
            this.Identity.Manufacturer = "SNBC";
            this.Identity.ProductFamily = "Virtual Scanners";
            this.Identity.Version.MajorNum = 1;
            this.Identity.Version.MinorNum = 0;
            this.Identity.Version.Info = "Node.js Proxy Driver v1.0";

            // Initialize HTTP client
            _httpClient = new HttpClient();
            _httpClient.Timeout = TimeSpan.FromSeconds(30);
        }

        /// <summary>
        /// Called when the host application (e.g. PaperScan) enables the Data Source (State 4 -> 5).
        /// This is the primary entry point for acquisition.
        /// </summary>
        protected override void OnEnableDS(TwainEventArgs e)
        {
            try
            {
                // Synchronously fetch image from Node.js service.
                // We do this here so the driver can block the host until the data is ready.
                byte[] imageBytes = FetchImageFromServiceSync();

                if (imageBytes != null && imageBytes.Length > 0)
                {
                    // Convert the image data to a Windows Device Independent Bitmap (DIB).
                    IntPtr hDib = ImageToDibHelper.ConvertToDib(imageBytes);

                    if (hDib != IntPtr.Zero)
                    {
                        // TransferNext performs the heavy lifting:
                        // 1. Signals the TWAIN Data Source Manager (DSM) that data is ready (State 6).
                        // 2. Responds to the Application's "Get Image" request with our DIB handle (State 7).
                        this.TransferNext(hDib);
                    }
                    else
                    {
                        throw new Exception("Unable to convert received data to a valid Bitmap.");
                    }
                }
                else
                {
                    // No data returned - could be a cancellation or an empty result.
                    this.DisableDS();
                }
            }
            catch (Exception ex)
            {
                // Cleanly abort without crashing the host.
                this.DisableDS();
                
                // Note: In some versions of Saraff.Twain.DS, ShowUI might be in a different property or e might be castable
                // We'll check if e is TwainEventArgs and use a generic message if unsure
                System.Windows.Forms.MessageBox.Show(
                    $"Proxy Error: {ex.Message}", 
                    "SNBC Node Proxy", 
                    System.Windows.Forms.MessageBoxButtons.OK, 
                    System.Windows.Forms.MessageBoxIcon.Error);
            }
        }

        private byte[] FetchImageFromServiceSync()
        {
            try
            {
                // Prepare request
                var requestBody = new { timestamp = DateTime.Now.ToString("yyyy-MM-ddTHH:mm:ss") };
                var content = new StringContent(JsonConvert.SerializeObject(requestBody), Encoding.UTF8, "application/json");

                // Execute synchronous POST (blocking TWAIN state until response)
                var response = _httpClient.PostAsync(NODE_API_URL, content).GetAwaiter().GetResult();

                if (!response.IsSuccessStatusCode)
                {
                    throw new Exception($"Node.js service returned error: {response.StatusCode}");
                }

                string jsonResponse = response.Content.ReadAsStringAsync().GetAwaiter().GetResult();
                var result = JsonConvert.DeserializeObject<ScanResponse>(jsonResponse);

                if (result == null || !result.Success)
                {
                    throw new Exception("Node.js service reported unsuccessful scan.");
                }

                if (string.IsNullOrEmpty(result.Image))
                {
                    return null; // No image data returned
                }

                // Handle data URI scheme if present (e.g. "data:image/jpeg;base64,")
                string base64Data = result.Image;
                if (base64Data.Contains(","))
                {
                    base64Data = base64Data.Split(',')[1];
                }

                return Convert.FromBase64String(base64Data);
            }
            catch (Exception)
            {
                // Re-throw to be caught by OnEnableDS
                throw;
            }
        }

        protected override void Dispose(bool disposing)
        {
            if (disposing)
            {
                _httpClient?.Dispose();
            }
            base.Dispose(disposing);
        }
    }

    /// <summary>
    /// Response model matching the Node.js API payload
    /// </summary>
    public class ScanResponse
    {
        [JsonProperty("success")]
        public bool Success { get; set; }

        [JsonProperty("image")]
        public string Image { get; set; }
    }

    /// <summary>
    /// Utility class for GDI/TWAIN memory operations
    /// </summary>
    public static class ImageToDibHelper
    {
        [DllImport("kernel32.dll", SetLastError = true)]
        private static extern IntPtr GlobalAlloc(uint uFlags, UIntPtr dwBytes);

        [DllImport("kernel32.dll", SetLastError = true)]
        private static extern IntPtr GlobalLock(IntPtr hMem);

        [DllImport("kernel32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        private static extern bool GlobalUnlock(IntPtr hMem);

        private const uint GHND = 0x0042; // GMEM_MOVEABLE | GMEM_ZEROINIT

        public static IntPtr ConvertToDib(byte[] imageBytes)
        {
            using (var inputMs = new MemoryStream(imageBytes))
            using (var bitmap = new Bitmap(inputMs))
            {
                // Save to BMP format in memory to get the DIB structure
                // TWAIN Native transfer expects a packed DIB (BITMAPINFOHEADER + Bits)
                using (var bmpMs = new MemoryStream())
                {
                    bitmap.Save(bmpMs, ImageFormat.Bmp);
                    byte[] bmpFullBytes = bmpMs.ToArray();

                    // A standard .BMP file has a 14-byte BITMAPFILEHEADER.
                    // A TWAIN DIB is the content of the BMP file MINUS this header.
                    int fileHeaderSize = 14;
                    int dibSize = bmpFullBytes.Length - fileHeaderSize;

                    if (dibSize <= 0) return IntPtr.Zero;

                    // Allocate global memory (required for TWAIN handles)
                    IntPtr hDib = GlobalAlloc(GHND, (UIntPtr)dibSize);
                    if (hDib == IntPtr.Zero) return IntPtr.Zero;

                    IntPtr pDib = GlobalLock(hDib);
                    try
                    {
                        // Copy the BMP data (skipping the 14-byte file header) into the global memory
                        Marshal.Copy(bmpFullBytes, fileHeaderSize, pDib, dibSize);
                    }
                    finally
                    {
                        GlobalUnlock(hDib);
                    }

                    return hDib;
                }
            }
        }
    }
}

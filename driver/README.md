# SNBC Node Proxy TWAIN Driver

This is a Virtual TWAIN Data Source built in C# using the `Saraff.Twain.NET` library. 
It acts as a synchronous proxy between a TWAIN host application (like PaperScan) and a local Node.js API.

## How it Works
1. **Host Request:** The host app (e.g. PaperScan) opens the source "SNBC Node Proxy" and clicks Scan.
2. **Proxy Intercept:** The `OnEnableDS` method is triggered.
3. **Web Call:** The proxy makes a synchronous HTTP POST to `http://localhost:8080/api/scan`.
4. **Data Conversion:** The JSON response is parsed. The Base64 image is converted to a standard Windows DIB (Device Independent Bitmap).
5. **Handoff:** The DIB memory handle is passed back to the TWAIN DSM (Data Source Manager).
6. **Display:** The host app receives the image as if it came from a physical scanner.

## Build Requirements
- **Visual Studio:** 2019 or later recommended.
- **Target Framework:** .NET Framework 4.7.2.
- **Platform:** You **MUST** compile for `x86` (32-bit). Most TWAIN host applications are 32-bit and will only see 32-bit Data Sources.
- **Dependencies:** 
  - `Saraff.Twain.DS`
  - `Saraff.Twain.NET`
  - `Newtonsoft.Json`

## Installation / Registration
TWAIN Data Sources are specialized DLLs that must be placed where the TWAIN Data Source Manager (DSM) can find them.

1. **Rename Output:** Build the project. Rename your `SnbcNodeProxy.dll` to `SnbcNodeProxy.ds`.
2. **Move to Windows:** Copy the `.ds` file and its dependency (`Newtonsoft.Json.dll`) to `C:\Windows\twain_32\SnbcNodeProxy\`.
3. **Registry (Optional but recommended):** For DSM 2.0 compatibility, you may need a registry entry at `HKEY_LOCAL_MACHINE\SOFTWARE\TWAIN Working Group\Data Sources`. However, placing it in `twain_32` is usually sufficient for discovery.

## Troubleshooting
- **Not Visible:** Ensure you compiled as `x86`. 64-bit host apps look in `twain_64`, 32-bit apps look in `twain_32`.
- **Timeout:** The HTTP request has a 30-second timeout. Ensure your Node.js service responds before then.
- **Memory Errors:** TWAIN requires `GlobalAlloc` with the `GHND` flag for memory handles. This is already handled in the provided `ImageToDibHelper`.

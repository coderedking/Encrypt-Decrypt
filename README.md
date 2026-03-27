# AES Encryption–Decryption Tool

A modern, Netlify-compatible mini project built using HTML, CSS, and JavaScript.
It uses the browser's **Web Crypto API** to perform client-side encryption and decryption with **AES-GCM (256-bit)**.

## Features

- AES-256 encryption using AES-GCM
- Password-based key derivation with PBKDF2
- Modern responsive UI
- Pure frontend project
- Netlify-ready deployment
- No backend required

## Project Structure

```
aes-netlify-tool/
├── index.html
├── styles.css
├── script.js
├── netlify.toml
└── README.md
```

## Run Locally

### Option 1: Directly open in browser
1. Extract the ZIP.
2. Open `index.html` in a modern browser like Chrome or Edge.

### Option 2: Run with VS Code Live Server
1. Open the project folder in VS Code.
2. Install the **Live Server** extension.
3. Right-click `index.html` and choose **Open with Live Server**.

## Deploy on Netlify

### Method 1: Drag and Drop
1. Extract the ZIP.
2. Go to Netlify.
3. Choose **Add new site** → **Deploy manually**.
4. Drag and drop the extracted project folder.

### Method 2: GitHub + Netlify
1. Upload the project to a GitHub repository.
2. In Netlify, choose **Add new site** → **Import an existing project**.
3. Connect your GitHub repo.
4. Use these settings:
   - Build command: leave empty
   - Publish directory: `.`
5. Deploy the site.

## Security Note

This is a good academic or mini-project implementation for demonstrating AES encryption in the browser.
For production-grade secure systems, key management, threat modeling, and UX hardening matter a lot more than most student demos admit.

## How Encryption Payload Works

The encrypted output is a Base64 string containing JSON with:
- `salt`
- `iv`
- `data`

These are used to reconstruct the key and decrypt the data with the same password.

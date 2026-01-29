const QRCode = require('qrcode');
const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function question(prompt) {
    return new Promise(resolve => rl.question(prompt, resolve));
}

async function main() {
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║           WiFi QR Code Generator                           ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    // Get WiFi details
    const ssid = await question('WiFi Name (SSID): ');
    const password = await question('WiFi Password: ');

    console.log('\nSecurity Type:');
    console.log('  1. WPA/WPA2/WPA3 (most common)');
    console.log('  2. WEP (old/legacy)');
    console.log('  3. None (open network)');
    const secChoice = await question('Choose (1/2/3): ');

    let security;
    switch (secChoice.trim()) {
        case '2': security = 'WEP'; break;
        case '3': security = 'nopass'; break;
        default: security = 'WPA';
    }

    rl.close();

    // Generate WiFi QR string
    // Format: WIFI:T:<security>;S:<ssid>;P:<password>;;
    let wifiString;
    if (security === 'nopass') {
        wifiString = `WIFI:T:nopass;S:${ssid};;`;
    } else {
        wifiString = `WIFI:T:${security};S:${ssid};P:${password};;`;
    }

    console.log('\nGenerating QR code...\n');

    // Generate QR code
    const outputFile = 'wifi-qr-code.png';

    await QRCode.toFile(outputFile, wifiString, {
        errorCorrectionLevel: 'M',
        margin: 2,
        width: 500,
        color: {
            dark: '#000000',
            light: '#ffffff'
        }
    });

    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log('║  ✓ QR Code Generated Successfully!                         ║');
    console.log('╠════════════════════════════════════════════════════════════╣');
    console.log(`║  File: ${outputFile.padEnd(49)}║`);
    console.log('║                                                            ║');
    console.log('║  WiFi Details:                                             ║');
    console.log(`║    SSID: ${ssid.padEnd(48)}║`);
    console.log(`║    Security: ${security.padEnd(44)}║`);
    console.log('║                                                            ║');
    console.log('╠════════════════════════════════════════════════════════════╣');
    console.log('║  NEXT STEPS:                                               ║');
    console.log('║  1. Enable Mobile Hotspot with above credentials           ║');
    console.log('║  2. Run: node server.js  (as Administrator)                ║');
    console.log('║  3. Print wifi-qr-code.png for users to scan               ║');
    console.log('║                                                            ║');
    console.log('║  When users scan → Connect to WiFi → App auto-opens!       ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    // Also save a text file with instructions
    const instructions = `
WiFi QR Code Instructions
=========================

WiFi Details:
- SSID: ${ssid}
- Password: ${password}
- Security: ${security}

Setup Steps:
1. Enable Mobile Hotspot on your laptop/phone
   - Set network name to: ${ssid}
   - Set password to: ${password}

2. Run the server (as Administrator):
   cd captive-portal-app
   node server.js

3. Print or display wifi-qr-code.png

4. Users scan QR → Auto-connect → App opens!

Troubleshooting:
- If app doesn't auto-open, users can open browser and go to any website
- Make sure server is running before users connect
- Port 80 must be available (close other web servers)
`;

    fs.writeFileSync('INSTRUCTIONS.txt', instructions);
    console.log('Also saved: INSTRUCTIONS.txt\n');
}

main().catch(console.error);

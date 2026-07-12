#Note
```
The backend is hosted on free render server it will stop working after 15 - 20 mins of inactive 
so i kindly request you to click this below link to start the backend server before using the frontend
```
https://chat-app-backend-95vt.onrender.com/health

# Chat App Frontend (React Native / Expo)

This is a real-time chat application frontend built with React Native and Expo. It supports running on both **Web** and **Mobile** (via the Expo Go app).

#Live preview
https://aashishjawalker.github.io/chat_app_frontend/
 ```
User ID : live1
password : 111111
User ID : live2
password : 222222
 ```

## Prerequisites

- **Node.js** (v18 or higher recommended)
- **Expo Go** app installed on your physical mobile device (available on Google Play Store and iOS App Store)

## Installation

1. Navigate to the frontend directory:
   ```bash
   cd chatApp-clone-frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```

## Configuration

To connect the frontend to the backend, create a file named `.env` in the root of this frontend folder (sibling to `package.json`).

Inside the `.env` file, define **`EXPO_PUBLIC_API_URL`** based on how you are running the app:

### 1. Running Locally on Web Browser
If you are running the frontend locally in your web browser (`http://localhost:8081`) and the backend is running locally on port 5000:
```env
EXPO_PUBLIC_API_URL=http://localhost:5000
```

### 2. Running Locally on Physical Mobile Device (Wi-Fi)
If you are running the app on a physical phone via **Expo Go**, a physical phone cannot connect to `localhost`. You must use your computer's local network IP address (both devices must be on the same Wi-Fi):
```env
EXPO_PUBLIC_API_URL=http://<YOUR_COMPUTER_IP>:5000
```
*Example:* `EXPO_PUBLIC_API_URL=http://192.168.0.103:5000`  
*(To find your computer IP: on Windows, open command prompt and run `ipconfig`. Look for "IPv4 Address" under your Wi-Fi connection).*

### 3. Running Locally on Physical Mobile Device (Tunnel)
If your Wi-Fi router blocks local device connections, start an SSH tunnel (Pinggy) in a separate terminal:
```bash
ssh -p 443 -R0:localhost:5000 qr@a.pinggy.io
```
Then update your `.env` to point to the secure URL generated (e.g. `https://xxxx.run.pinggy-free.link`):
```env
EXPO_PUBLIC_API_URL=https://xxxx.run.pinggy-free.link
```

### 4. Running Production (Connected to Live Hosted Backend)
If you want both your local Web and Mobile app to connect to your permanently hosted backend on Render:
```env
EXPO_PUBLIC_API_URL=https://chat-app-backend-95vt.onrender.com
```

---

## How to Run Locally

### Running on Web
To open and run the app in your web browser:
1. Start the Expo development server:
   ```bash
   npm run web
   ```
2. The browser should open automatically, or you can navigate to `http://localhost:8081`.

### Running on Mobile (Local Connection)
*Note: Your computer and physical phone must be connected to the exact same Wi-Fi network.*
1. Start the Expo development server:
   ```bash
   npm start
   ```
2. Expo will generate a QR code in the terminal.
3. Open the **Expo Go** app on your phone, select "Scan QR Code", and scan the terminal QR code.

---

## How to Run with Mobile (Online Tunnel Connection)

If your local Wi-Fi router isolates devices (client isolation) or your Windows firewall blocks direct incoming connections, you can expose your local backend server to the internet using a secure HTTPS tunnel via **Pinggy**.

### Step 1: Start the Tunnel on the Backend
1. Open a new terminal on your computer.
2. Expose your backend server (port 5000) over a secure HTTPS public URL:
   ```bash
   ssh -p 443 -R0:localhost:5000 qr@a.pinggy.io
   ```
3. Copy the clean `https://...` link printed on your screen (e.g., `https://xxxx-xxxx.run.pinggy-free.link`).
   *Note: Free Pinggy tunnels expire after 60 minutes. If it disconnects, just run the command again to get a new URL.*

### Step 2: Update Frontend Environment Variables
1. Open your frontend `.env` file.
2. Overwrite `EXPO_PUBLIC_API_URL` with your new public HTTPS tunnel link:
   ```env
   EXPO_PUBLIC_API_URL=https://xxxx-xxxx.run.pinggy-free.link
   ```

### Step 3: Run the App
1. In your frontend terminal, stop the previous server (press `Ctrl + C`) and restart it:
   ```bash
   npm start
   ```
2. Scan the new QR code with your phone. The app will communicate securely through the HTTPS tunnel directly to your local backend server!

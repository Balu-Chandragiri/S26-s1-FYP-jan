# 🚀 Quick Start - Access Your Project on Multiple Devices

## ✅ Configuration Complete!

Your project is now configured to be accessible from any device on your WiFi network.

---

## 📱 Access URLs

### **Your Computer's Local IP:** `192.168.137.37`

### **Access from any device on the same WiFi:**

- **Frontend:** `http://192.168.137.37:5176`
- **Backend API:** `http://192.168.137.37:5001`

---

## 🎯 Steps to Access on Other Devices

### **1. Make sure servers are running:**

```bash
# Terminal 1 - Backend API
cd "/Users/itz_chandragiri_04/Documents/fyp s26/FYP S26 S1/fypp"
python3 api.py

# Terminal 2 - Frontend
cd "/Users/itz_chandragiri_04/Documents/fyp s26/FYP S26 S1/client"
npm run dev
```

### **2. On your phone/tablet/other computer:**
- Connect to the **same WiFi network**
- Open browser
- Go to: **`http://192.168.137.37:5176`**

### **3. Test it:**
- Login as Student or Professor
- Try the placement predictor
- View attendance history

---

## ⚠️ Important Notes

### **If your IP changes:**
Your local IP might change when you:
- Restart your WiFi router
- Reconnect to WiFi
- Switch networks

**To find your current IP again:**
```bash
ifconfig en0 | grep "inet " | awk '{print $2}'
```

### **If devices can't connect:**

**Check firewall settings:**
```bash
# Mac: System Preferences → Security & Privacy → Firewall
# Allow incoming connections for Terminal and Node
```

**Make sure both devices are on the same network:**
- Both must be connected to the same WiFi
- Guest networks are usually isolated (use main network)

---

## 🌍 For Internet Access (Not Just Local WiFi)

See the full deployment guide: [DEPLOYMENT.md](file:///Users/itz_chandragiri_04/Documents/fyp%20s26/FYP%20S26%20S1/DEPLOYMENT.md)

**Quick options:**
- **ngrok** - Temporary public URL (fastest)
- **Vercel + Render** - Permanent cloud deployment (best for portfolio)

---

## 🔥 Restart Required

**The frontend needs to restart to apply network changes.**

Kill the current `npm run dev` and start it again:
```bash
cd "/Users/itz_chandragiri_04/Documents/fyp s26/FYP S26 S1/client"
npm run dev
```

You should see:
```
➜  Local:   http://localhost:5176/
➜  Network: http://192.168.137.37:5176/
```

That "Network" URL is what you use on other devices! 📱

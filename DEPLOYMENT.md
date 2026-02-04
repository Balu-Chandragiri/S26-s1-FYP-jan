# FYP S26 S1 - Deployment Guide

## 🌐 Deployment Options

### **Option 1: Local Network Deployment** (Quick Setup)
Access your project from any device on the same WiFi network.

#### Setup Steps:

**1. Update Frontend Configuration:**
Edit `client/vite.config.js`:
```js
export default defineConfig({
  server: {
    host: '0.0.0.0',  // Expose to network
    port: 5176,
  }
})
```

**2. Find Your Local IP:**
```bash
# Mac/Linux
ifconfig | grep "inet " | grep -v 127.0.0.1

# Windows
ipconfig
```
Look for something like `192.168.x.x`

**3. Update API URL:**
In `client/.env`, update:
```
VITE_API_URL=http://YOUR_LOCAL_IP:5001/api
```

**4. Start Both Servers:**
```bash
# Terminal 1 - Backend
cd fypp
python3 api.py

# Terminal 2 - Frontend  
cd client
npm run dev
```

**5. Access from Other Devices:**
- Open browser on phone/tablet
- Navigate to: `http://YOUR_LOCAL_IP:5176`

---

### **Option 2: Cloud Deployment** (Internet Access)

#### **A. Frontend (Vercel)** ⭐ Recommended

**Prerequisites:**
- Create GitHub account
- Push your code to GitHub

**Steps:**
```bash
cd client

# Install Vercel CLI
npm install -g vercel

# Build production version
npm run build

# Deploy
vercel

# Follow prompts, select your GitHub repo
```

**Configure Environment:**
In Vercel dashboard, add environment variable:
```
VITE_API_URL=https://your-backend-url.onrender.com/api
```

---

#### **B. Backend (Render)** ⭐ Recommended

**Steps:**
1. Go to [render.com](https://render.com) and sign up
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Configure:
   - **Name:** fyp-s26-api
   - **Root Directory:** `fypp`
   - **Environment:** Python 3
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `python3 api.py`
5. Add environment variable:
   - `PORT=5001`
6. Click "Create Web Service"

**Important:** Free tier sleeps after inactivity. First request may take 30-60 seconds.

---

#### **C. Alternative: Railway**

**Steps:**
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Deploy backend
cd fypp
railway init
railway up

# Deploy frontend
cd ../client
railway init
railway up
```

---

### **Option 3: ngrok** (Temporary Public URL)
Perfect for quick demos without deployment.

```bash
# Install ngrok
brew install ngrok  # Mac
# or download from ngrok.com

# Expose frontend
ngrok http 5176

# Copy the https URL (e.g., https://abc123.ngrok.io)
# Share this URL with anyone!
```

**Limitations:**
- URL changes on restart
- Free tier has connection limits
- Not for production

---

## ⚠️ Important Considerations

### **Attendance System Challenge:**
The OpenCV-based attendance system **requires local webcam access** and cannot run on cloud servers.

**Solutions:**
1. **Hybrid Approach:** Deploy everything to cloud, but run attendance script locally
2. **Mobile App:** Convert to React Native for mobile camera access
3. **Web RTC:** Use browser webcam API instead of OpenCV (requires major refactor)

**Recommendation:** Keep attendance system **local** for now, deploy rest to cloud.

---

## 🔒 Security Checklist

Before deploying:
- [ ] Remove hardcoded passwords/secrets
- [ ] Add `.env` files to `.gitignore`
- [ ] Enable CORS only for your frontend domain
- [ ] Add rate limiting to API
- [ ] Use HTTPS (Vercel/Render provide this automatically)

---

## 📝 Deployment Checklist

### Frontend:
- [ ] `npm run build` works without errors
- [ ] Update `VITE_API_URL` to production backend
- [ ] Test all routes work
- [ ] Verify images/assets load correctly

### Backend:
- [ ] All dependencies in `requirements.txt`
- [ ] Excel file for ML model included
- [ ] Face recognition model (`.pkl`) included
- [ ] API endpoints working
- [ ] CORS configured for frontend domain

---

## 🚀 Recommended Deployment Flow

**For Your Project:**

1. **Now (Development/Demo):**
   - Use **Local Network** deployment
   - Access on multiple devices via WiFi
   - Perfect for college presentations

2. **Later (Production):**
   - Frontend → **Vercel** (free, fast)
   - Backend → **Render** (free tier available)
   - Attendance → Keep local or refactor for web

---

## 📊 Cost Breakdown

| Service | Free Tier | Paid (if needed) |
|---------|-----------|------------------|
| **Vercel** | ✅ Unlimited | $20/month |
| **Render** | ✅ 750 hrs/month | $7/month |
| **Railway** | ✅ $5 credit/month | $5-20/month |
| **ngrok** | ✅ Limited | $8/month |

**Bottom Line:** You can deploy for **FREE** initially!

---

## 🎯 Next Steps

**Choose your deployment path:**

1. **Quick Demo?** → Use ngrok (5 minutes)
2. **College Network?** → Local network (10 minutes)
3. **Portfolio Project?** → Vercel + Render (30 minutes)

Want me to help you with any of these deployment options?

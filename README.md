# Off-Road Semantic Scene Segmentation 🌲🛣️

A cutting-edge, end-to-end AI platform built for the **2026 Off-Road Segmentation Hackathon**. This project combines a high-performance deep learning backend with a beautiful, professional, glassmorphic React frontend to provide pixel-wise terrain analysis of off-road environments.

## 🌟 Key Features

- **Advanced Segmentation**: Powered by the **DINOv2 ViT-Base** backbone combined with ConvNeXt architecture.
- **High-Fidelity UI**: A fully bespoke, single-file React component architecture (`app.jsx`) styled with native CSS variables, interactive comparison sliders, and floating glassmorphic metric cards.
- **10 Distinct Terrain Classes**: Capable of identifying Background, Trees, Lush Bushes, Dry Grass, Dry Bushes, Ground Clutter, Logs, Rocks, Landscape, and Sky.
- **Real-Time Inference Interface**: Simply drag and drop an off-road image to instantly visualize color-coded segmentation masks.

## 🛠️ Technology Stack

- **Frontend Core**: React.js, Vite
- **Frontend Styling**: Native CSS Variables, Flexbox/CSS Grid, Lucide-React icons
- **Backend Core**: Python, Flask, PyTorch
- **Model Architecture**: DINOv2 (Vision Transformer)

## 🚀 Getting Started

To run this application locally, you will need two terminal windows—one for the AI Backend and one for the Frontend Dashboard.

### 1. Start the Flask Backend
The backend loads the PyTorch models and serves the segmentation API on port 5000.
```bash
cd backend
python app.py
```
*(Ensure all PyTorch and Flask dependencies from `requirements.txt` / your Python environment are installed first).*

### 2. Start the Frontend Dashboard
The frontend runs via Vite and serves the modern React dashboard.
```bash
cd frontend
npm install
npm run dev
```

Navigate to `http://localhost:5173` in your browser to view and interact with the application!

## 📸 Interface Peek

- **Drag & Drop Upload:** Seamless dropping of full-color off-road images.
- **Side-by-Side Comparison:** Interactive sliders to wipe between the original frame and the AI's predicted color map.
- **Live Metrics:** Real-time generation of Validation IoU, Dice Score, and Pixel Accuracy.

---
*Built by @Chandureddy0405 for the 2026 Hackathon.*
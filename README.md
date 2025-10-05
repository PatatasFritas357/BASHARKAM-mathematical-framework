# 🦈 Gulf of Mexico – Blacknose Shark Foraging Hotspots

**Carcharhinus acronotus** habitat suitability modeling using Google Earth Engine.

This project maps and analyzes potential foraging hotspots for the **Blacknose Shark** (*Carcharhinus acronotus*) across the **Gulf of Mexico**. The model estimates monthly habitat suitability based on oceanographic variables derived from satellite data.

---

## 🌍 Overview

The script calculates a **habitat suitability index (HSI)** ranging from 0 (unsuitable) to 1 (optimal).  
It evaluates environmental conditions month by month throughout 2022 to highlight regions that offer favorable conditions for Blacknose Shark foraging.

---

## 🧮 Mathematical Framework

The **Habitat Suitability Index (HSI)** is defined as a weighted linear combination of three normalized environmental suitability layers:

\[
\text{HSI} = 0.40 \times S_{SST} + 0.35 \times S_{CHL} + 0.25 \times S_{SSH}
\]

Where:

- \( S_{SST} \): Suitability based on **Sea Surface Temperature**  
- \( S_{CHL} \): Suitability based on **Chlorophyll-a concentration**  
- \( S_{SSH} \): Suitability derived from **Sea Surface Height gradient**  

Each term \( S_i \) is a piecewise function scaled between 0 and 1:

- **SST suitability:**  
  - 1.0 if 23 °C ≤ SST ≤ 27 °C  
  - 0.6 if 20 °C ≤ SST < 23 °C or 27 °C < SST ≤ 28 °C  
  - 0 otherwise  

- **CHL-a suitability:**  
  - 1.0 if 0.5 ≤ CHL ≤ 8 mg/m³  
  - 0.6 if 0.3 ≤ CHL < 0.5 mg/m³ or 8 < CHL ≤ 15 mg/m³  
  - 0.2 otherwise  

- **SSH suitability:**  
  Derived from the magnitude of the spatial gradient of sea surface height (frontal activity), normalized to [0, 1].

The final HSI is clipped to the Gulf of Mexico region and computed for each month, producing a 12-image collection representing monthly habitat conditions.

---

## 📁 Repository Contents

- `Gulf of Mexico - Blacknose Shark F.js` — main Google Earth Engine script  
- `README.md` — project documentation  

---

## ⚙️ Requirements

To run this script, you’ll need:

- A [Google Earth Engine account](https://earthengine.google.com/)  
- Access to the [Code Editor](https://code.earthengine.google.com/)  
- Permissions for the datasets: `JAXA/GCOM-C` and `HYCOM`

---

## 🚀 How to Use

1. Open the [Google Earth Engine Code Editor](https://code.earthengine.google.com/).  
2. Create a new script and paste the contents of  
   `Gulf of Mexico - Blacknose Shark F.js`.  
3. Click **Run** to execute.  
4. Toggle layers in the **Layers** panel to explore the outputs.

If you have a public GEE link, you can include it here:  
👉 [Open in Earth Engine](https://code.earthengine.google.com/)

---

## 🗺️ Outputs

The script generates:

- **Monthly maps** (January–December):  
  - Habitat Suitability  
  - Prime Hotspots (>0.75)  
- **Seasonal averages:** Winter, Spring, Summer, Fall  
- **Annual average** and **persistent hotspot** layers

Summer months (June–September) are visible by default.

---

## 📊 Console Output

When executed, the GEE console prints:

- Model parameters and classification thresholds  
- Hotspot classes:  
  - Prime > 0.75  
  - Good 0.6–0.75  
  - Moderate 0.45–0.6  
  - Low < 0.45  
- Monthly hotspot area estimates (in km²)

---

## 📍 Key High-Suitability Areas

- Mississippi River Delta  
- Texas–Louisiana Shelf  
- Campeche Bank (Mexico)  
- West Florida Shelf  
- Mobile Bay region  

---

## 📚 References

- [Google Earth Engine Documentation](https://developers.google.com/earth-engine)  
- Datasets used:  
  - `JAXA/GCOM-C/L3/OCEAN/SST/V3`  
  - `JAXA/GCOM-C/L3/OCEAN/CHLA/V3`  
  - `HYCOM/sea_surface_elevation`  
- Author: *Your name or GitHub username*

---

## 🧭 License

Please credit the author and cite this repository if used in publications.

---

### 💡 Notes

The default configuration runs for **2022**, but the `year` variable can be changed to analyze other years (depending on data availability).

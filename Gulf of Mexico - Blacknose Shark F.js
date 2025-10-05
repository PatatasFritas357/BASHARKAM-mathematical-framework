// Gulf of Mexico - Blacknose Shark Foraging Hotspots (Month by Month)
// Carcharhinus acronotus habitat suitability modeling

// ========== DEFINE GULF OF MEXICO STUDY AREA ========== 
var gulfOfMexico = ee.Geometry.Polygon([
  [[-97.5, 30.0], [-97.5, 18.0], [-80.0, 18.0], 
   [-80.0, 30.0], [-97.5, 30.0]]
]);

Map.addLayer(gulfOfMexico, {color: 'white'}, 'Gulf of Mexico Boundary', true, 0.5);

// ========== PARAMETERS ==========
var year = 2022;
var months = ee.List.sequence(1, 12);

// Month names for labels
var monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                  'July', 'August', 'September', 'October', 'November', 'December'];

// ========== FUNCTION TO CALCULATE MONTHLY HABITAT SUITABILITY ==========
var calculateMonthlyHabitat = function(month) {
  month = ee.Number(month);
  
  // Define date range for the month
  var startDate = ee.Date.fromYMD(year, month, 1);
  var endDate = startDate.advance(1, 'month');
  
  // ========== SEA SURFACE TEMPERATURE ==========
  var sstDataset = ee.ImageCollection('JAXA/GCOM-C/L3/OCEAN/SST/V3')
    .filterDate(startDate, endDate)
    .filterBounds(gulfOfMexico)
    .filter(ee.Filter.eq('SATELLITE_DIRECTION', 'D'));
  
  var sstImage = sstDataset.mean().multiply(0.0012).add(-10);
  var sst = sstImage.select('SST_AVE');
  
  // SST suitability: 20-28°C (optimal: 23-27°C)
  var sstSuitability = sst.expression(
    '(sst >= 20 && sst <= 28) ? ' +
    '((sst >= 23 && sst <= 27) ? 1.0 : 0.6) : 0',
    {'sst': sst}
  );
  
  // ========== CHLOROPHYLL-A ==========
  var chlaDataset = ee.ImageCollection('JAXA/GCOM-C/L3/OCEAN/CHLA/V3')
    .filterDate(startDate, endDate)
    .filterBounds(gulfOfMexico)
    .filter(ee.Filter.eq('SATELLITE_DIRECTION', 'D'));
  
  var chlaImage = chlaDataset.mean().multiply(0.0016);
  var chla = chlaImage.select('CHLA_AVE');
  
  // Chlorophyll-a suitability: 0.5-8 mg/m³ optimal
  var chlaSuitability = chla.expression(
    '(chla >= 0.3 && chla <= 15) ? ' +
    '((chla >= 0.5 && chla <= 8) ? 1.0 : 0.6) : 0.2',
    {'chla': chla}
  );
  
  // ========== SEA SURFACE HEIGHT ==========
  var sshDataset = ee.ImageCollection('HYCOM/sea_surface_elevation')
    .filterDate(startDate, endDate)
    .filterBounds(gulfOfMexico);
  
  var sshImage = sshDataset.mean().select('surface_elevation');
  
  // Calculate SSH gradient
  var sshGradient = sshImage.gradient();
  var sshMagnitude = sshGradient.select('x').pow(2)
    .add(sshGradient.select('y').pow(2))
    .sqrt();
  
  var sshSuitability = sshMagnitude.unitScale(0, 50).clamp(0, 1);
  
  // ========== COMBINED HABITAT SUITABILITY ==========
  var habitatSuitability = sstSuitability.multiply(0.40)
    .add(chlaSuitability.multiply(0.35))
    .add(sshSuitability.multiply(0.25))
    .clip(gulfOfMexico);
  
  return habitatSuitability
    .set('month', month)
    .set('year', year)
    .set('system:time_start', startDate.millis());
};

// ========== PROCESS ALL MONTHS ==========
print('Processing monthly habitat suitability...');

var monthlyHabitat = ee.ImageCollection(months.map(calculateMonthlyHabitat));

print('Monthly habitat images created:', monthlyHabitat.size());

// ========== VISUALIZATION PARAMETERS ==========
var suitabilityVis = {
  min: 0,
  max: 1,
  palette: [
    '8B0000', 'FF0000', 'FF4500', 'FFA500', 
    'FFFF00', 'ADFF2F', '00FF00', '006400'
  ]
};

// ========== ADD MONTHLY LAYERS TO MAP ==========
print('');
print('=== MONTHLY FORAGING HOTSPOT LAYERS ===');

for (var i = 0; i < 12; i++) {
  var monthNum = i + 1;
  var monthImage = ee.Image(monthlyHabitat.filter(ee.Filter.eq('month', monthNum)).first());
  
  // Prime hotspots for each month
  var primeHotspots = monthImage.gte(0.75).selfMask();
  
  // Add habitat suitability layer (hidden by default except June-September)
  var isVisible = (monthNum >= 6 && monthNum <= 9); // Show summer months
  Map.addLayer(monthImage, suitabilityVis, 
    monthNames[i] + ' - Habitat Suitability', isVisible);
  
  // Add prime hotspots layer
  Map.addLayer(primeHotspots, {palette: ['#FF00FF']}, 
    monthNames[i] + ' - Prime Hotspots (>0.75)', false);
  
  print(monthNames[i] + ' layers added');
}

// ========== CALCULATE SEASONAL AVERAGES ==========
print('');
print('=== SEASONAL ANALYSIS ===');

// Winter (Dec, Jan, Feb)
var winter = monthlyHabitat.filter(ee.Filter.inList('month', [12, 1, 2])).mean();
Map.addLayer(winter, suitabilityVis, 'Winter Average (Dec-Feb)', false);

// Spring (Mar, Apr, May)
var spring = monthlyHabitat.filter(ee.Filter.inList('month', [3, 4, 5])).mean();
Map.addLayer(spring, suitabilityVis, 'Spring Average (Mar-May)', false);

// Summer (Jun, Jul, Aug)
var summer = monthlyHabitat.filter(ee.Filter.inList('month', [6, 7, 8])).mean();
Map.addLayer(summer, suitabilityVis, 'Summer Average (Jun-Aug)', false);

// Fall (Sep, Oct, Nov)
var fall = monthlyHabitat.filter(ee.Filter.inList('month', [9, 10, 11])).mean();
Map.addLayer(fall, suitabilityVis, 'Fall Average (Sep-Nov)', false);

// ========== ANNUAL AVERAGE ==========
var annualMean = monthlyHabitat.mean();
var annualPrimeHotspots = annualMean.gte(0.75).selfMask();

Map.addLayer(annualMean, suitabilityVis, 'Annual Average Habitat', false);
Map.addLayer(annualPrimeHotspots, {palette: ['#FF0000']}, 
  'Annual Prime Hotspots (>0.75)', false);

// ========== MAP CONFIGURATION ==========
Map.centerObject(gulfOfMexico, 6);
Map.setOptions('HYBRID');

// ========== STATISTICS ==========
print('');
print('=== ANALYSIS SUMMARY ===');
print('Species: Carcharhinus acronotus (Blacknose Shark)');
print('Region: Gulf of Mexico');
print('Year:', year);
print('');
print('=== MODEL PARAMETERS ===');
print('Optimal SST: 23-27°C (suitable: 20-28°C)');
print('Optimal Chlorophyll-a: 0.5-8 mg/m³');
print('SSH Gradient: Frontal zones');
print('Weights: SST (40%), Chl-a (35%), SSH (25%)');
print('');
print('=== HOTSPOT CLASSIFICATION ===');
print('Prime: >0.75 (Magenta)');
print('Good: 0.6-0.75');
print('Moderate: 0.45-0.6');
print('Low: <0.45');
print('');
print('=== LAYER ORGANIZATION ===');
print('Individual Months:');
print('  - Each month has Habitat Suitability + Prime Hotspots layers');
print('  - Summer months (Jun-Sep) visible by default');
print('  - Toggle other months in Layers panel');
print('');
print('Seasonal Averages:');
print('  - Winter (Dec-Feb)');
print('  - Spring (Mar-May)');
print('  - Summer (Jun-Aug) - Peak foraging season');
print('  - Fall (Sep-Nov)');
print('');
print('Annual Average:');
print('  - Year-round habitat suitability');
print('  - Persistent hotspot areas');
print('');
print('=== USAGE TIPS ===');
print('1. Toggle layers in the Layers panel (top right)');
print('2. Compare months to see seasonal patterns');
print('3. Summer months typically show best conditions');
print('4. Coastal areas near river deltas show high productivity');
print('5. Prime hotspots (magenta) indicate best foraging areas');
print('');
print('=== KEY REGIONS TO WATCH ===');
print('- Mississippi River Delta (high nutrients)');
print('- Texas-Louisiana shelf');
print('- Campeche Bank, Mexico');
print('- West Florida Shelf');
print('- Mobile Bay region');

// ========== CALCULATE MONTHLY HOTSPOT AREAS ==========
print('');
print('=== CALCULATING MONTHLY HOTSPOT AREAS ===');
print('(This may take a moment...)');

var pixelArea = ee.Image.pixelArea();

months.evaluate(function(monthList) {
  monthList.forEach(function(m) {
    var monthImage = ee.Image(monthlyHabitat.filter(ee.Filter.eq('month', m)).first());
    var primeHotspots = monthImage.gte(0.75);
    
    var area = primeHotspots.multiply(pixelArea).reduceRegion({
      reducer: ee.Reducer.sum(),
      geometry: gulfOfMexico,
      scale: 5000,
      maxPixels: 1e9
    });
    
    area.evaluate(function(result) {
      var areaKm2 = (result.constant / 1e6).toFixed(0);
      print(monthNames[m-1] + ' prime hotspot area: ~' + areaKm2 + ' km²');
    });
  });
});
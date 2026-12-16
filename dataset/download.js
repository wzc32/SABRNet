// SABRNet | Fujian coast | September-November 2024
// Upload annotations.tif as an Earth Engine image and edit this ID.
var maskAsset = 'projects/YOUR_PROJECT/assets/annotations';
var start = '2024-09-01';
var end = '2024-12-01';  // Exclusive
var noData = -9999;
var exportName = 'SABRNet_Fujian_2024_Sep_Nov';

var labels = ee.Image(maskAsset).select([0]);
// Keep both pond and background pixels. Exclude NoData and any other values.
var valid = labels.eq(0).or(labels.eq(1));
var grid = labels.projection().getInfo();
var region = labels.geometry();

var s2 = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
  .filterBounds(region)
  .filterDate(start, end)
  .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 50))
  .select(['B3', 'B4', 'B8']);

// Apply the cloud threshold to scenes and retain cloud-affected pixels.
var optical = s2.mean().multiply(0.0001).rename(['G', 'R', 'NIR']);

var s1 = ee.ImageCollection('COPERNICUS/S1_GRD')
  .filterBounds(region)
  .filterDate(start, end)
  .filter(ee.Filter.eq('instrumentMode', 'IW'))
  .filter(ee.Filter.eq('resolution_meters', 10))
  .filter(ee.Filter.listContains('transmitterReceiverPolarisation', 'VV'))
  .filter(ee.Filter.listContains('transmitterReceiverPolarisation', 'VH'))
  .select(['VV', 'VH']);

// Average the GRD values in dB across both orbit directions.
var radar = s1.mean();
var composite = optical.addBands(radar)
  .select(['G', 'R', 'NIR', 'VV', 'VH'])
  .toFloat()
  .updateMask(valid);

print('Sentinel-2 scene count', s2.size());
print('Sentinel-1 scene count', s1.size());
print('Output band order', composite.bandNames());
print('Mask grid', grid);
Map.centerObject(region, 8);
Map.addLayer(composite, {bands: ['NIR', 'R', 'G'], min: 0, max: 0.4}, 'Sentinel-2');
Map.addLayer(composite, {bands: ['VV'], min: -25, max: 0}, 'Sentinel-1 VV', false);
Map.addLayer(labels.eq(1).selfMask(), {palette: ['00ffff']}, 'Pond labels', false);

// Export on the original grid. Splitting the raster keeps each file manageable.
Export.image.toDrive({
  image: composite.unmask({value: noData, sameFootprint: false}).toFloat(),
  description: exportName,
  folder: 'SABRNet',
  fileNamePrefix: exportName,
  region: region,
  crs: grid.crs,
  crsTransform: grid.transform,
  fileDimensions: 8192,
  maxPixels: 1e13,
  fileFormat: 'GeoTIFF',
  formatOptions: {noData: noData}
});
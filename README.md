# SABRNet dataset

This folder contains manual annotations of coastal aquaculture ponds in Fujian, China, and a Google Earth Engine script for exporting the corresponding Sentinel-2 and Sentinel-1 imagery for September through November 2024.

## Files

- [annotations.tif](annotations.tif) is a single-band GeoTIFF containing the pond annotations and the study area footprint.
- [download.js](download.js) exports a five-band seasonal mean composite to Google Drive on the annotation grid.

## Download the imagery

1. Download [annotations.tif](annotations.tif) and open the [Google Earth Engine Code Editor](https://code.earthengine.google.com/) with an Earth Engine project.
2. Under **Assets**, choose **NEW → Image upload** and upload the GeoTIFF. Use **255** for NoData and **SAMPLE** for the pyramiding policy. Keep **0** as a valid label.
3. Once ingestion finishes, copy the image asset ID. Paste [download.js](download.js) into the Code Editor and replace `projects/YOUR_PROJECT/assets/annotations` with your asset ID.
4. Click **Run**. Check the scene counts, band order and projection in the Console. Toggle **Pond labels** to compare the annotations with the imagery.
5. In **Tasks**, click **Run** for `SABRNet_Fujian_2024_Sep_Nov`. Download the GeoTIFF tiles from the **SABRNet** folder in Google Drive when the export finishes.

## Annotation grid

The mask spans 42,496 columns and 45,056 rows in WGS 84 (EPSG:4326). The pixel spacing is approximately 0.00008983153 degrees along each axis. The mask contains 2,115 nonempty blocks of 512 × 512 pixels.

| Mask value | Meaning | Pixels |
| --- | --- | ---: |
| 0 | Background | 500,621,706 |
| 1 | Aquaculture pond | 7,983,176 |
| 255 | NoData | 1,406,094,894 |

The export retains both background and pond pixels. The mask is stored separately from the five image bands.

## Composite and band order

Both collections cover 1 September through 30 November 2024, inclusive. The script computes the arithmetic mean of available observations for each pixel and band.

| Band | Name | Source | Values |
| ---: | --- | --- | --- |
| 1 | G | Sentinel-2 B3 | Green surface reflectance |
| 2 | R | Sentinel-2 B4 | Red surface reflectance |
| 3 | NIR | Sentinel-2 B8 | Near-infrared surface reflectance |
| 4 | VV | Sentinel-1 VV | Backscatter in dB |
| 5 | VH | Sentinel-1 VH | Backscatter in dB |

**Optical imagery.** The script selects [Sentinel-2 Level-2A](https://developers.google.com/earth-engine/datasets/catalog/COPERNICUS_S2_SR_HARMONIZED) scenes with `CLOUDY_PIXEL_PERCENTAGE < 50`. It retains cloud-affected pixels during compositing and multiplies the mean values by 0.0001 to obtain surface reflectance.

**SAR imagery.** The script selects [Sentinel-1 GRD](https://developers.google.com/earth-engine/datasets/catalog/COPERNICUS_S1_GRD) observations in IW mode with 10 m pixel spacing and both VV and VH polarizations. It averages the dB values from ascending and descending passes together.

## Dataset preparation

Mosaic the exported GeoTIFF tiles using their georeferencing and align the mosaic with `annotations.tif`. Starting at the upper-left corner of the annotation grid, crop the imagery and annotations into matching, non-overlapping 512 × 512 pixel patches. Skip patches containing only NoData.

Each sample pairs a five-band image with a single-band annotation mask. Use **0** for background and **1** for aquaculture ponds. Exclude pixels labeled **255** or marked **−9999** in any image band from training and evaluation.

For details on how we prepared the dataset and split the 2,115 paired patches into training and validation sets, see Section 3.2, *Data Acquisition and Preprocessing*, of our paper.

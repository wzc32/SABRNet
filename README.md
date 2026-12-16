# SABRNet

This repository accompanies the paper **Toward Robust Coastal Aquaculture Pond Extraction in Cloud-Prone Regions: A Semantically Consistent Optical–SAR Fusion Network**.

SABRNet extracts coastal aquaculture ponds from Sentinel-1 SAR and Sentinel-2 optical imagery. It uses semantic alignment and adaptive fusion (SAAF) to combine optical and SAR features and spatial–frequency boundary refinement (SFBR) to refine pond boundaries.

![SABRNet architecture](cover.png)

## Dataset

The [dataset](dataset/) folder contains manual pond annotations and a Google Earth Engine script for downloading the corresponding Sentinel-1 and Sentinel-2 imagery. See the [dataset README](dataset/README.md) for download and preparation instructions.

## Code

The SABRNet source code will be released in the [code](code/) folder after publication.

## Contact

For questions about the dataset or code, contact Zicheng Wang (wangzicheng@fzu.edu.cn) or Hua Su(suhua@fzu.edu.cn).

import { adaptServiceData, LegacyApiServiceData } from '../resources/js/lib/serviceAdapter.js';

function runTests() {
  console.log("Running Data Adapter Tests...\n");

  // Test 1: Complete API Response (e.g. CCTV)
  const cctvLegacy: LegacyApiServiceData = {
    id: 101,
    title: "CCTV Installation",
    slug: "cctv-security-systems",
    category: "security",
    description: "Professional CCTV installation.",
    starting_price: "1200 SAR",
    images: [
      { id: 1, image_path: "/cctv-hero.jpg", sort_order: 1, is_primary: true },
      { id: 2, image_path: "/cctv-gal1.jpg", sort_order: 2, is_primary: false }
    ]
  };
  const cctvRes = adaptServiceData(cctvLegacy, "cctv");
  console.assert(cctvRes.id === "101", "CCTV id mismatch");
  console.assert(cctvRes.categoryId === "security", "CCTV category mismatch");
  console.assert(cctvRes.pricing.type === "starting" && cctvRes.pricing.amount === 1200, "CCTV price mismatch");
  console.assert(cctvRes.media?.heroImage === "/cctv-hero.jpg", "CCTV hero mismatch");
  console.assert(cctvRes.media?.gallery?.length === 1, "CCTV gallery mismatch");
  console.log("✓ Test 1 Passed: Complete API Response");

  // Test 2: Missing API, Fallback to SSOT (Electrical)
  const ssotRes = adaptServiceData(null, "electrical");
  console.assert(ssotRes.id === "electrical", "SSOT id mismatch");
  console.assert(ssotRes.pricing.type === "starting" && ssotRes.pricing.amount === 150, "SSOT price mismatch");
  console.log("✓ Test 2 Passed: API Failure + SSOT Fallback");

  // Test 3: No Images
  const noImageLegacy: LegacyApiServiceData = {
    id: 102,
    title: "No Image Service",
    images: []
  };
  const noImageRes = adaptServiceData(noImageLegacy, "no-image");
  console.assert(noImageRes.media === undefined, "No image media mismatch");
  console.log("✓ Test 3 Passed: Service with no image");

  // Test 4: Unparseable Price
  const noPriceLegacy: LegacyApiServiceData = {
    id: 103,
    title: "Call for price",
    starting_price: "Contact us"
  };
  const noPriceRes = adaptServiceData(noPriceLegacy, "no-price");
  console.assert(noPriceRes.pricing.type === "unlisted", "No price type mismatch");
  console.log("✓ Test 4 Passed: Unparseable price maps to unlisted");

  // Test 5: Incomplete API Response
  const incompleteLegacy: LegacyApiServiceData = {};
  const incompleteRes = adaptServiceData(incompleteLegacy, "unknown");
  console.assert(incompleteRes.id === "unknown", "Incomplete id mismatch");
  console.assert(incompleteRes.pricing.type === "unlisted", "Incomplete price mismatch");
  console.assert(incompleteRes.flags.isEmergency === false, "Incomplete flags mismatch");
  console.log("✓ Test 5 Passed: Incomplete API response handled gracefully");

  console.log("\nAll tests executed successfully!");
}

runTests();

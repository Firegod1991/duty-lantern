const va = 'https://www.va.gov/find-locations/';

export const locators = [
  { name: 'VA health care', source: 'VA.gov', href: va, facilityType: 'health', summary: 'Search for VA hospitals and clinics.' },
  { name: 'Vet Centers', source: 'VA.gov', href: va, facilityType: 'vet_center', summary: 'Look for community-based readjustment counseling.' },
  { name: 'VA benefits offices', source: 'VA.gov', href: va, facilityType: 'benefits', summary: 'Find benefits offices and in-person help.' },
  { name: 'USO centers', source: 'USO', href: 'https://www.uso.org/locations', summary: 'Find centers at airports, installations, and other locations. Check access rules at the center.' },
  { name: 'Fisher Houses', source: 'Fisher House Foundation', href: 'https://www.fisherhouse.org/programs/houses/', summary: 'Find lodging for eligible military or veteran families during medical treatment.' },
  { name: 'Base ticket offices', source: 'Military OneSource', href: 'https://www.militaryonesource.mil/benefits/information-tickets-travel-program/', summary: 'Find installation ticket and travel offices for local attractions and trips.' },
  { name: 'National parks', source: 'National Park Service', href: 'https://www.nps.gov/findapark/index.htm', summary: 'Look up parks by location, then check military or disability pass eligibility.' },
  { name: 'Blue Star Museums', source: 'National Endowment for the Arts', href: 'https://www.arts.gov/initiatives/blue-star-museums', summary: 'Check the participating museum list and seasonal military-family admission dates.' },
  { name: 'Food banks and meal programs', source: 'Feeding America', href: 'https://www.feedingamerica.org/need-help-find-food', summary: 'Find free groceries, pantries, and meal sites by ZIP code.' },
  { name: 'Meals on Wheels', source: 'Meals on Wheels America', href: 'https://www.mealsonwheelsamerica.org/find-meals-and-services/', summary: 'Look up home-delivered meals and senior dining near you.' },
  { name: 'VA national cemeteries', source: 'VA.gov', href: va, facilityType: 'cemetery', summary: 'Find a national cemetery and start burial scheduling.' },
];

export function locatorUrl(locator, zip) {
  if (!locator.facilityType || !/^\d{5}$/.test(zip)) return locator.href;
  const url = new URL(locator.href);
  url.searchParams.set('address', zip);
  url.searchParams.set('facilityType', locator.facilityType);
  return url.href;
}

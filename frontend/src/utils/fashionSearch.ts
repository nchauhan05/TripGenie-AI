
export function searchFashionProducts(query: string) {
  const searchQuery = encodeURIComponent(query.trim());

  if (!searchQuery) {
    return [];
  }

  return [
    {
      name: "Myntra",
      url: `https://www.google.com/search?q=site%3Amyntra.com+${searchQuery}`,
    },
    {
      name: "Flipkart",
      url: `https://www.google.com/search?q=site%3Aflipkart.com+${searchQuery}`,
    },
    {
      name: "Nykaa Fashion",
      url: `https://www.google.com/search?q=site%3Anykaafashion.com+${searchQuery}`,
    },
  ];
}

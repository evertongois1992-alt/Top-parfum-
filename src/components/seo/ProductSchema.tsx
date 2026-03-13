import { Product } from "@/types";

interface Props {
  product: Product;
  url: string;
}

export default function ProductSchema({ product, url }: Props) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description || product.short_description,
    image: product.image_url ? [product.image_url] : undefined,
    brand: product.brand_name
      ? { "@type": "Brand", name: product.brand_name }
      : undefined,
    sku: product.sku,
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "BRL",
      price: product.price,
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      seller: { "@type": "Organization", name: "Top Parfum" },
    },
    aggregateRating:
      (product.review_count ?? 0) > 0
        ? {
            "@type": "AggregateRating",
            ratingValue: product.avg_rating,
            reviewCount: product.review_count,
            bestRating: 5,
            worstRating: 1,
          }
        : undefined,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

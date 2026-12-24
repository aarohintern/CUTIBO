import { products as dresses } from "./pages/Dresses";
import { products as toys } from "./pages/Toys";
import { products as accessories } from "./pages/Accessories";
import { products as essentials } from "./pages/Essentials";

const collections = [
    { slug: "dresses", label: "Dresses", products: dresses, aliases: "dress" },
    { slug: "toys", label: "Toys", products: toys, aliases: "toy" },
    { slug: "accessories", label: "Accessories", products: accessories, aliases: "accessory" },
    { slug: "essentials", label: "Essentials", products: essentials, aliases: "essential" },
];

const ageAliases = {
    "0-1 years": "newborn baby",
    "1-3 years": "toddler",
    "3-5 years": "preschool",
    "5-8 years": "kids children",
};

export const staticSearchProducts = collections.flatMap(({ slug, label, products, aliases }) =>
    products.map((product) => ({
        ...product,
        storeCategory: slug,
        categoryLabel: label,
        searchAliases: `${aliases} ${ageAliases[product.age?.toLowerCase()] || ""}`,
    }))
);

const normalize = (value) => String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[^a-z0-9-]+/g, " ")
    .trim();

export function matchesStaticProduct(product, query) {
    const terms = normalize(query).split(/\s+/).filter(Boolean);
    if (!terms.length) return false;

    const searchableText = normalize([
        product.name,
        product.category,
        product.categoryLabel,
        product.storeCategory,
        product.searchAliases,
        product.type,
        product.age,
        product.gender,
        product.colour,
        product.occasion,
        product.description,
    ].join(" "));

    return terms.every((term) => searchableText.includes(term));
}

import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Heart, Search as SearchIcon, ShoppingBag } from "lucide-react";
import api, { errMsg } from "../shared/api";
import { createApiCartItem, createStaticCartItem, money, useCart } from "./CartContext";
import { matchesStaticProduct, staticSearchProducts } from "./searchData";
import "./Search.css";

const categoryAliases = {
    accessories: "accessory accessories",
    dresses: "dress dresses",
    essentials: "essential essentials",
    toys: "toy toys",
};

const normalizeIdentity = (value) => String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const getCategoryIntent = (query) => {
    const terms = normalizeIdentity(query).split(/\s+/);
    return Object.entries(categoryAliases).find(([, aliases]) =>
        terms.some((term) => aliases.split(" ").includes(term))
    )?.[0] || "";
};

const matchesCatalogProduct = (product, query) => {
    const category = product.category_name || product.category || "";
    const categorySlug = product.category_slug || "";
    const intent = getCategoryIntent(query);
    const categoryText = normalizeIdentity(`${categorySlug} ${category}`);
    const categoryMatchesIntent = intent
        && categoryAliases[intent].split(" ").some((alias) => categoryText.includes(alias));

    const nameSignalsDifferentCategory = /\b(?:boys?|girls?)\s+wear\b/i.test(product.name || "");
    if (intent && nameSignalsDifferentCategory && !matchesStaticProduct({ name: product.name }, query)) {
        return false;
    }

    if (intent && !categoryMatchesIntent && !matchesStaticProduct({ name: product.name }, query)) {
        return false;
    }

    return matchesStaticProduct({
        ...product,
        category,
        categoryLabel: category,
        storeCategory: categorySlug,
        searchAliases: categoryAliases[categorySlug] || "",
        type: product.type || category,
        age: product.age_group || product.age || "",
    }, query);
};

const matchesCatalogCategory = (category, query) => matchesStaticProduct({
    name: category.name,
    category: category.name,
    categoryLabel: category.name,
    storeCategory: category.slug,
    searchAliases: categoryAliases[category.slug] || "",
}, query);

function SearchProductCard({ product, add, toggleWishlist, isWishlisted }) {
    const isStatic = Boolean(product.storeCategory);
    const category = product.categoryLabel && product.category
        ? `${product.categoryLabel} · ${product.category}`
        : product.category_name || product.category || product.categoryLabel || "CUTIBO";
    const image = product.image || product.images?.[0];
    const sizes = !isStatic && Array.isArray(product.sizes) ? product.sizes : [];
    const [size, setSize] = useState("");
    const cartItem = isStatic
        ? createStaticCartItem(product, product.storeCategory)
        : createApiCartItem(product, size);
    const wishlistItem = isStatic ? cartItem : createApiCartItem(product);
    const saved = isWishlisted(wishlistItem);
    const price = Number(product.price || 0);
    const mrp = Number(product.mrp || 0);
    const discount = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
    const available = product.stock == null || Number(product.stock) > 0;
    const productHref = isStatic
        ? `/static-product/${product.storeCategory}/${product.id}`
        : product.slug
            ? `/product/${product.slug}`
            : "/shop";

    return (
        <article className="search-product-card">
            <div className="search-product-media">
                <Link
                    to={productHref}
                    className="search-product-image-link"
                    aria-label={`View ${product.name}`}
                >
                    {image
                        ? <img src={image} alt={product.name} loading="lazy" />
                        : <span className="search-product-image-fallback" aria-hidden="true">{product.name?.[0] || "C"}</span>}
                </Link>
                {discount > 0 && <span className="search-product-discount">{discount}% off</span>}
                {!available && <span className="search-product-sold-out">Sold out</span>}
                <button
                    type="button"
                    className={`search-product-wishlist${saved ? " is-saved" : ""}`}
                    aria-label={`${saved ? "Remove" : "Add"} ${product.name} ${saved ? "from" : "to"} wishlist`}
                    aria-pressed={saved}
                    onClick={() => toggleWishlist(wishlistItem)}
                >
                    <Heart size={19} fill={saved ? "currentColor" : "none"} aria-hidden="true" />
                </button>
            </div>

            <div className="search-product-content">
                <span className="search-product-category">{category}</span>
                <h2><Link to={productHref}>{product.name}</Link></h2>
                <p className={`search-product-availability${available ? "" : " is-unavailable"}`}>
                    {available ? "Available" : "Currently unavailable"}
                </p>
                <div className="search-product-pricing">
                    <strong>{money(price)}</strong>
                    {discount > 0 && <del>{money(mrp)}</del>}
                </div>

                {sizes.length > 0 && (
                    <label className="search-product-size">
                        <span>Size</span>
                        <select value={size} onChange={(event) => setSize(event.target.value)}>
                            <option value="">Choose a size</option>
                            {sizes.map((option) => <option key={option} value={option}>{option}</option>)}
                        </select>
                    </label>
                )}

                <div className="search-product-actions">
                    <Link to={productHref} className="search-product-view">View Product</Link>
                    <button
                        type="button"
                        className="search-product-add"
                        disabled={!available || (sizes.length > 0 && !size)}
                        onClick={() => add(cartItem)}
                    >
                        <ShoppingBag size={15} aria-hidden="true" />
                        Add to Cart
                    </button>
                </div>
            </div>
        </article>
    );
}

export default function SearchResults() {
    const [params] = useSearchParams();
    const query = params.get("q")?.trim() || "";
    const { add, toggleWishlist, isWishlisted } = useCart();
    const [catalogProducts, setCatalogProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [catalogError, setCatalogError] = useState("");

    const staticMatches = useMemo(
        () => staticSearchProducts.filter((product) => matchesStaticProduct(product, query)),
        [query]
    );

    useEffect(() => {
        let active = true;
        setCatalogProducts([]);
        setCatalogError("");

        if (!query) {
            setLoading(false);
            return () => { active = false; };
        }

        const loadCatalog = async () => {
            setLoading(true);
            const [searchResult, categoriesResult] = await Promise.allSettled([
                api.get(`/products?q=${encodeURIComponent(query)}&limit=50`),
                api.get("/categories"),
            ]);

            const found = new Map();
            const failures = [];
            const addMatchingProducts = (data) => {
                if (!Array.isArray(data?.items)) {
                    failures.push("The online catalog returned unexpected product data.");
                    return;
                }
                for (const product of data.items) {
                    if (matchesCatalogProduct(product, query)) found.set(product.id, product);
                }
            };

            if (searchResult.status === "fulfilled") {
                addMatchingProducts(searchResult.value.data);
            } else {
                failures.push(errMsg(searchResult.reason));
            }

            if (categoriesResult.status === "fulfilled") {
                const categories = categoriesResult.value.data;
                if (Array.isArray(categories)) {
                    const matchingCategories = categories.filter((category) => matchesCatalogCategory(category, query));
                    const categoryResults = await Promise.allSettled(
                        matchingCategories.map((category) =>
                            api.get(`/products?category=${encodeURIComponent(category.slug)}&limit=50`)
                        )
                    );

                    categoryResults.forEach((result) => {
                        if (result.status === "fulfilled") addMatchingProducts(result.value.data);
                        else failures.push(errMsg(result.reason));
                    });
                } else {
                    failures.push("The online catalog returned unexpected category data.");
                }
            } else {
                failures.push(errMsg(categoriesResult.reason));
            }

            if (active) {
                setCatalogProducts([...found.values()]);
                setCatalogError(failures[0] || "");
                setLoading(false);
            }
        };

        loadCatalog();
        return () => { active = false; };
    }, [query]);

    const catalogMatches = useMemo(() => {
        const staticNames = new Set(staticMatches.map((product) => normalizeIdentity(product.name)));
        const seen = new Set();

        return catalogProducts.filter((product) => {
            if (!matchesCatalogProduct(product, query)) return false;

            const name = normalizeIdentity(product.name);
            if (!name || staticNames.has(name) || seen.has(name)) return false;
            seen.add(name);
            return true;
        });
    }, [catalogProducts, query, staticMatches]);

    if (!query) {
        return (
            <main className="search-results-page">
                <section className="search-results-empty">
                    <SearchIcon size={34} aria-hidden="true" />
                    <h1>Find a little something lovely</h1>
                    <p>Enter a product, category, or age group in the search bar.</p>
                    <Link to="/">Continue Shopping</Link>
                </section>
            </main>
        );
    }

    const hasResults = staticMatches.length > 0 || catalogMatches.length > 0;

    return (
        <main className="search-results-page">
            <header className="search-results-header">
                <span>CURATED FOR YOUR LITTLE ONES</span>
                <h1>Search Results</h1>
                <p>Matches for <strong>“{query}”</strong></p>
            </header>

            {catalogError && (
                <p className="search-results-error" role="alert">
                    Some online catalog results could not be loaded: {catalogError}
                </p>
            )}
            {loading && <p className="search-results-status" role="status">Searching the online catalog…</p>}

            {!loading && !hasResults && (
                <section className="search-results-empty">
                    <SearchIcon size={34} aria-hidden="true" />
                    <h2>{catalogError ? "No matches in our collections" : "No products found"}</h2>
                    <p>
                        {catalogError
                            ? `We couldn’t find a match for “${query}” in our collections. The online catalog could not be reached, so its results may be incomplete.`
                            : `We couldn’t find a match for “${query}”. Try another product name, category, or age group.`}
                    </p>
                    <Link to="/">Continue Shopping</Link>
                </section>
            )}

            {hasResults && (
                <section className="search-results-grid" aria-label="Matching products">
                    {staticMatches.map((product) => (
                        <SearchProductCard
                            key={`static-${product.storeCategory}-${product.id}`}
                            product={product}
                            add={add}
                            toggleWishlist={toggleWishlist}
                            isWishlisted={isWishlisted}
                        />
                    ))}
                    {catalogMatches.map((product) => (
                        <SearchProductCard
                            key={`catalog-${product.id}`}
                            product={product}
                            add={add}
                            toggleWishlist={toggleWishlist}
                            isWishlisted={isWishlisted}
                        />
                    ))}
                </section>
            )}
        </main>
    );
}

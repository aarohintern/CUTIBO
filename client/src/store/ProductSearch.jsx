import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search as SearchIcon } from "lucide-react";
import api, { errMsg } from "../shared/api";
import { staticSearchProducts, matchesStaticProduct } from "./searchData";
import "./Search.css";

const productLink = (product) => product.storeCategory
    ? `/static-product/${product.storeCategory}/${product.id}`
    : product.slug
        ? `/product/${product.slug}`
        : "/shop";

export default function ProductSearch({ compact = false }) {
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [apiProducts, setApiProducts] = useState([]);
    const [apiError, setApiError] = useState("");
    const [loading, setLoading] = useState(false);

    const staticMatches = useMemo(
        () => staticSearchProducts.filter((product) => matchesStaticProduct(product, query)).slice(0, 5),
        [query]
    );

    useEffect(() => {
        const term = query.trim();
        setApiProducts([]);
        setApiError("");
        if (term.length < 2) {
            setLoading(false);
            return undefined;
        }

        let active = true;
        const timeout = setTimeout(() => {
            setLoading(true);
            api.get(`/products?q=${encodeURIComponent(term)}&limit=5`)
                .then(({ data }) => {
                    if (active) setApiProducts(Array.isArray(data.items) ? data.items : []);
                })
                .catch((error) => {
                    if (active) setApiError(errMsg(error));
                })
                .finally(() => {
                    if (active) setLoading(false);
                });
        }, 220);

        return () => {
            active = false;
            clearTimeout(timeout);
        };
    }, [query]);

    const suggestions = [
        ...staticMatches,
        ...apiProducts.filter((product) => !staticMatches.some(
            (match) => match.name.toLowerCase() === product.name?.toLowerCase()
        )),
    ].slice(0, 6);

    const submit = (event) => {
        event.preventDefault();
        const term = query.trim();
        if (!term) return;
        setOpen(false);
        navigate(`/search?q=${encodeURIComponent(term)}`);
    };

    return (
        <div className={`product-search${compact ? " product-search--compact" : ""}`}>
            <button
                type="button"
                className="product-search-trigger"
                aria-label={open ? "Close product search" : "Search products"}
                aria-expanded={open}
                onClick={() => setOpen((value) => !value)}
            >
                <SearchIcon aria-hidden="true" />
            </button>

            {open && (
                <div className="product-search-panel">
                    <form className="product-search-form" role="search" onSubmit={submit}>
                        <label className="sr-only" htmlFor="cutibo-product-search">Search products</label>
                        <input
                            id="cutibo-product-search"
                            type="search"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            onKeyDown={(event) => {
                                if (event.key === "Escape") setOpen(false);
                            }}
                            placeholder="Search products, categories, or ages"
                            autoFocus
                        />
                        <button type="submit" aria-label="Show search results" disabled={!query.trim()}>
                            <SearchIcon aria-hidden="true" />
                        </button>
                    </form>

                    {query.trim().length < 2 ? (
                        <p className="product-search-hint">Try a product, category, colour, or age group.</p>
                    ) : (
                        <div className="product-search-suggestions" aria-live="polite">
                            {loading && <p className="product-search-status">Searching products…</p>}
                            {!loading && suggestions.length > 0 && (
                                <ul>
                                    {suggestions.map((product) => {
                                        const category = product.categoryLabel || product.category_name || product.category || "CUTIBO";
                                        return (
                                            <li key={`${product.storeCategory || "catalog"}-${product.id}`}>
                                                <Link to={productLink(product)} onClick={() => setOpen(false)}>
                                                    {product.image || product.images?.[0]
                                                        ? <img src={product.image || product.images[0]} alt="" />
                                                        : <span className="product-search-image-placeholder" aria-hidden="true" />}
                                                    <span>
                                                        <strong>{product.name}</strong>
                                                        <small>{category}</small>
                                                    </span>
                                                </Link>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                            {!loading && suggestions.length === 0 && (
                                <p className="product-search-status">No quick matches yet. Search all products for “{query.trim()}”.</p>
                            )}
                            {apiError && <p className="product-search-error" role="status">Online catalog suggestions unavailable: {apiError}</p>}
                            <button type="button" className="product-search-all" onClick={submit}>
                                View all results for “{query.trim()}”
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

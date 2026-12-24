import { useEffect } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { createStaticCartItem, useCart } from "./CartContext";

import { products as dresses } from "./pages/Dresses";
import { products as toys } from "./pages/Toys";
import { products as accessories } from "./pages/Accessories";
import { products as essentials } from "./pages/Essentials";

import "./OurCollections.css";

const ageCategories = [
    { slug: "newborn", name: "Newborn", productAge: "0-1 Years" },
    { slug: "toddler", name: "Toddler", productAge: "1-3 Years" },
    { slug: "preschool", name: "Preschool", productAge: "3-5 Years" },
    { slug: "kids", name: "Kids", productAge: "5-8 Years" }
];

const collectionProducts = [
    ...dresses.map(product => ({ ...product, storeCategory: "dresses" })),
    ...toys.map(product => ({ ...product, storeCategory: "toys" })),
    ...accessories.map(product => ({ ...product, storeCategory: "accessories" })),
    ...essentials.map(product => ({ ...product, storeCategory: "essentials" }))
];

export default function OurCollections() {
    const { add, toggleWishlist, isWishlisted } = useCart();
    const [searchParams] = useSearchParams();
    const ageSlug = searchParams.get("age");
    const selectedAge = ageCategories.find(category => category.slug === ageSlug);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [ageSlug]);

    if (ageSlug && !selectedAge) {
        return <Navigate to="/our-collections" replace />;
    }

    const filteredProducts = selectedAge
        ? collectionProducts.filter(product => product.age === selectedAge.productAge)
        : collectionProducts;

    return (
        <main className="our-collections-page">
            <nav className="our-collections-breadcrumb" aria-label="Breadcrumb">
                <Link to="/">Home</Link>
                <span>/</span>
                <Link to="/our-collections">Our Collections</Link>
                <span>/</span>
                <span>{selectedAge ? selectedAge.name : "All Products"}</span>
            </nav>

            <header className="our-collections-header">
                <span className="our-collections-eyebrow">CURATED WITH LOVE</span>
                <h1>Our Collections</h1>
                <h2>{selectedAge ? `${selectedAge.name} Collection` : "All Products"}</h2>
                <p>
                    Thoughtfully selected little finds for every age and stage.
                </p>

                <nav className="our-collections-filters" aria-label="Filter products by age">
                    <Link
                        to="/our-collections"
                        className={!selectedAge ? "active" : ""}
                        aria-current={!selectedAge ? "page" : undefined}
                    >
                        All Products
                    </Link>
                    {ageCategories.map(category => (
                        <Link
                            key={category.slug}
                            to={`/our-collections?age=${category.slug}`}
                            className={selectedAge?.slug === category.slug ? "active" : ""}
                            aria-current={selectedAge?.slug === category.slug ? "page" : undefined}
                        >
                            {category.name}
                        </Link>
                    ))}
                </nav>
            </header>

            <section className="our-collections-content" aria-label={`${selectedAge ? selectedAge.name : "All"} products`}>
                <p className="our-collections-count">
                    Showing <strong>{filteredProducts.length}</strong> of {collectionProducts.length} products
                </p>

                <div className="our-collections-grid">
                    {filteredProducts.map(product => {
                        const cartItem = createStaticCartItem(product, product.storeCategory);
                        const wishlisted = isWishlisted(cartItem);
                        const detailLink = `/static-product/${product.storeCategory}/${product.id}`;

                        return (
                            <article
                                className="our-collections-card"
                                key={`${product.storeCategory}-${product.id}`}
                            >
                                <div className="our-collections-image-wrap">
                                    <Link
                                        to={detailLink}
                                        className="our-collections-image"
                                        tabIndex="-1"
                                        aria-hidden="true"
                                    >
                                        <img src={product.image} alt="" />
                                    </Link>
                                    <button
                                        type="button"
                                        className="our-collections-wishlist"
                                        onClick={() => toggleWishlist(cartItem)}
                                        aria-label={`${wishlisted ? "Remove" : "Add"} ${product.name} ${wishlisted ? "from" : "to"} wishlist`}
                                        aria-pressed={wishlisted}
                                    >
                                        {wishlisted ? "♥" : "♡"}
                                    </button>
                                </div>

                                <div className="our-collections-card-info">
                                    <span className="our-collections-category">
                                        {product.category}
                                    </span>
                                    <h3>{product.name}</h3>
                                    <p>₹{product.price.toLocaleString("en-IN")}</p>
                                    <div className="our-collections-card-actions">
                                        <button
                                            type="button"
                                            className="our-collections-cart-button"
                                            onClick={() => add(cartItem)}
                                        >
                                            Add to Cart
                                        </button>
                                        <Link
                                            to={detailLink}
                                            className="our-collections-view-button"
                                        >
                                            View Product <span aria-hidden="true">↗</span>
                                        </Link>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            </section>
        </main>
    );
}

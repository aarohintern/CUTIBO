
import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { createStaticCartItem, useCart } from "./CartContext";

import { products as dresses } from "./pages/Dresses";
import { products as toys } from "./pages/Toys";
import { products as accessories } from "./pages/Accessories";
import { products as essentials } from "./pages/Essentials";

import "./StaticProductDetail.css";

const productCollections = {
    dresses,
    toys,
    accessories,
    essentials
};

const categoryNames = {
    dresses: "Dresses",
    toys: "Toys",
    accessories: "Accessories",
    essentials: "Essentials"
};

export default function StaticProductDetail() {
    const { category, id } = useParams();
    const { add, toggleWishlist, isWishlisted } = useCart();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [category, id]);

    const product = productCollections[category]?.find(
        item => String(item.id) === String(id)
    );

    if (!product) {
        return (
            <div className="static-detail-message">
                <h2>Product not found</h2>
                <Link to="/">Return to Home</Link>
            </div>
        );
    }

    const cartItem = createStaticCartItem(product, category);

    return (
        <div className="static-detail-page">

            <div className="static-detail-breadcrumb">
                <Link to="/">Home</Link>
                <span>/</span>

                <Link to={`/${category}`}>
                    {categoryNames[category]}
                </Link>

                <span>/</span>
                <span>{product.name}</span>
            </div>

            <div className="static-detail-container">

                <div className="static-detail-image">
                    <img
                        src={product.image}
                        alt={product.name}
                    />
                </div>

                <div className="static-detail-info">

                    <span className="static-detail-category">
                        {product.category}
                    </span>

                    <h1>{product.name}</h1>

                    <p className="static-detail-price">
                        ₹{product.price.toLocaleString("en-IN")}
                    </p>

                    <p className="static-detail-description">
                        Discover this beautiful {product.name.toLowerCase()},
                        carefully selected for your little one's comfort
                        and style.
                    </p>

                    {product.age && (
                        <p>
                            <strong>Age Group:</strong> {product.age}
                        </p>
                    )}

                    {product.gender && (
                        <p>
                            <strong>Gender:</strong> {product.gender}
                        </p>
                    )}

                    {product.size && (
                        <p>
                            <strong>Size:</strong> {product.size}
                        </p>
                    )}

                    {product.colour && (
                        <p>
                            <strong>Colour:</strong> {product.colour}
                        </p>
                    )}

                    {product.type && (
                        <p>
                            <strong>Type:</strong> {product.type}
                        </p>
                    )}

                    {product.occasion && (
                        <p>
                            <strong>Occasion:</strong> {product.occasion}
                        </p>
                    )}

                    <div className="static-detail-actions">
                        <button
                            type="button"
                            className="static-detail-add-to-cart"
                            onClick={() => add(cartItem)}
                        >
                            Add to Cart
                        </button>
                        <button
                            type="button"
                            className="static-detail-wishlist"
                            onClick={() => toggleWishlist(cartItem)}
                            aria-pressed={isWishlisted(cartItem)}
                        >
                            {isWishlisted(cartItem) ? "♥ Saved to Wishlist" : "♡ Add to Wishlist"}
                        </button>
                    </div>

                    <Link
                        to={`/${category}`}
                        className="static-detail-back"
                    >
                        ← Back to Shopping
                    </Link>

                </div>
            </div>
        </div>
    );
}

import { Link } from "react-router-dom";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import { money, useCart } from "./CartContext";
import { Img } from "./ui";
import "./Wishlist.css";

const productLink = (item) => item.source === "static"
    ? `/static-product/${item.storeCategory}/${item.product_id}`
    : item.slug
        ? `/product/${item.slug}`
        : "/shop";

export default function Wishlist() {
    const { wishlist, moveToCart, removeFromWishlist } = useCart();

    if (!wishlist.length) {
        return (
            <main className="wishlist-page">
                <section className="wishlist-empty">
                    <span className="wishlist-empty-icon" aria-hidden="true">
                        <Heart size={30} />
                    </span>
                    <span className="wishlist-eyebrow">SAVED WITH LOVE</span>
                    <h1>Your Wishlist is Waiting</h1>
                    <p>Keep the little things you love close by for later.</p>
                    <Link to="/our-collections" className="wishlist-primary-button">
                        Continue Shopping
                    </Link>
                </section>
            </main>
        );
    }

    return (
        <main className="wishlist-page">
            <header className="wishlist-header">
                <span className="wishlist-eyebrow">YOUR LITTLE FAVOURITES</span>
                <h1>My Wishlist</h1>
                <p aria-live="polite">{wishlist.length} saved {wishlist.length === 1 ? "treasure" : "treasures"}</p>
            </header>

            <section className="wishlist-content" aria-label="Saved products">
                {wishlist.map(item => {
                    const available = item.stock == null || item.stock > 0;

                    return (
                        <article
                            className="wishlist-item"
                            key={`${item.source === "static" ? item.storeCategory : "catalog"}-${item.product_id}-${item.size || ""}`}
                        >
                            <Link to={productLink(item)} className="wishlist-item-image">
                                <Img src={item.image} name={item.name} className="wishlist-product-image" />
                            </Link>

                            <div className="wishlist-item-info">
                                <span className="wishlist-item-category">
                                    {item.category || "CUTIBO Favourite"}
                                </span>
                                <h2>
                                    <Link to={productLink(item)}>{item.name}</Link>
                                </h2>
                                {item.size && <p className="wishlist-item-variant">Size {item.size}</p>}
                                <p className={`wishlist-availability ${available ? "available" : "unavailable"}`}>
                                    {available ? "Available" : "Currently unavailable"}
                                </p>
                                <strong className="wishlist-item-price">{money(item.price)}</strong>
                            </div>

                            <div className="wishlist-item-actions">
                                <button
                                    type="button"
                                    className="wishlist-cart-button"
                                    onClick={() => moveToCart(item)}
                                    disabled={!available}
                                >
                                    <ShoppingBag size={16} />
                                    Add to Cart
                                </button>
                                <button
                                    type="button"
                                    className="wishlist-remove-button"
                                    onClick={() => removeFromWishlist(item)}
                                >
                                    <Trash2 size={16} />
                                    Remove
                                </button>
                            </div>
                        </article>
                    );
                })}
            </section>

            <div className="wishlist-continue">
                <Link to="/our-collections">Continue Shopping</Link>
            </div>
        </main>
    );
}

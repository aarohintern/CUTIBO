
import { useState } from "react";
import "./Accessories.css";
import { useNavigate } from "react-router-dom";

const products = [
    {
        id: 1,
        name: "Baby Pink Satin Bow Clip",
        price: 149,
        category: "Hair Accessories",
        image: "https://www.childrensalon.com/media/catalog/product/cache/0/image/1000x1000/9df78eab33525d08d6e5fb8d27136e95/p/e/peach-ribbons-candy-pink-bow-hair-clip-12cm-11035-76535934c915a52af9dfdce68651a82f.jpg"
    },
    {
        id: 2,
        name: "Floral Princess Headband",
        price: 599,
        category: "Hair Accessories",
        image: "https://assets.abelandlula.com/images/t_default/f_auto%2Cw_1920/v1759852444/26-05475-006-XL-1/cerchietto-organza-fiori-bambina-rosa-XL-1.jpg"
    },
    {
        id: 3,
        name: "Little Princess Mini Bag",
        price: 899,
        category: "Kids' Bags",
        image: "https://i5.walmartimages.com/asr/2be08f77-cd2e-45f7-bce5-f93ebaa3e21c.90290c54e5621fa72a0c3a92a6b355c4.jpeg?odnBg=FFFFFF&odnHeight=768&odnWidth=768"
    },
    {
        id: 4,
        name: "Little Flower Jewellery Set",
        price: 499,
        category: "Kids' Jewellery",
        image: "https://www.cdiscount.com/pdt2/3/9/4/3/700x700/auc8859744058394/rw/10-pcs-bijoux-enfant-fille-collier-bracelet-set-po.jpg"
    }
];

function Accessories() {
    const navigate = useNavigate();
    const [category, setCategory] = useState("All");
    const [sort, setSort] = useState("default");
    const [wishlist, setWishlist] = useState([]);

    let filteredProducts = products.filter(
        product => category === "All" || product.category === category
    );

    if (sort === "low") {
        filteredProducts = [...filteredProducts].sort(
            (a, b) => a.price - b.price
        );
    } else if (sort === "high") {
        filteredProducts = [...filteredProducts].sort(
            (a, b) => b.price - a.price
        );
    }

    const toggleWishlist = (id) => {
        setWishlist(previous =>
            previous.includes(id)
                ? previous.filter(item => item !== id)
                : [...previous, id]
        );
    };

    return (
        <div className="accessories-page">

            <div className="accessories-breadcrumb">
                <a href="/">Home</a> / Accessories
            </div>

            <section className="accessories-hero">
                <div className="accessories-hero-content">
                    <span>✧ THE LITTLE DETAILS ✧</span>

                    <h1>
                        Little Details,<br />
                        <em>Lovely Memories.</em>
                    </h1>

                    <p>
                        Discover charming accessories that add a little
                        extra magic to every little one's everyday style.
                    </p>

                    <a href="#accessory-products">
                        Explore Accessories ↗
                    </a>
                </div>
            </section>

            <section
                className="accessories-collection"
                id="accessory-products"
            >
                <div className="accessories-heading">
                    <span>BEAUTIFULLY CURATED</span>
                    <h2>Little Things We Love</h2>
                    <p>
                        Thoughtful finishing touches for their special moments.
                    </p>
                </div>

                <div className="accessories-toolbar">

                    <div className="accessory-filters">
                        {[
                            "All",
                            "Hair Accessories",
                            "Bags",
                            "Jewellery"
                        ].map(item => (
                            <button
                                key={item}
                                className={category === item ? "selected" : ""}
                                onClick={() => setCategory(item)}
                            >
                                {item}
                            </button>
                        ))}
                    </div>

                    <select
                        value={sort}
                        onChange={event => setSort(event.target.value)}
                    >
                        <option value="default">Featured</option>
                        <option value="low">Price: Low to High</option>
                        <option value="high">Price: High to Low</option>
                    </select>

                </div>

                <div className="accessory-product-grid">

                    {filteredProducts.map(product => (
                        <article
                            className="accessory-product-card"
                            key={product.id}
                        >
                            <div className="accessory-product-image">

                                <img
                                    src={product.image}
                                    alt={product.name}
                                />

                                <button
                                    className="accessory-wishlist"
                                    onClick={() => toggleWishlist(product.id)}
                                    aria-label="Toggle wishlist"
                                >
                                    {wishlist.includes(product.id) ? "♥" : "♡"}
                                </button>

                            </div>

                            <span className="accessory-category">
                                {product.category}
                            </span>

                            <h3>{product.name}</h3>

                            <p className="accessory-price">
                                ₹{product.price.toLocaleString("en-IN")}
                            </p>

                            <button
                                className="accessory-add-button"
                                onClick={() => navigate(`/static-product/accessories/${product.id}`)}
                            >
                                View Product ↗
                            </button>
                        </article>
                    ))}

                </div>
            </section>

        </div>
    );
}

export default Accessories;

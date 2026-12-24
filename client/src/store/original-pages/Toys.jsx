
import { useState } from "react";
import "./Toys.css";

const products = [
    {
        id: 1,
        name: "Little Bear Soft Toy",
        price: 899,
        category: "Soft Toys",
        image: "https://images.unsplash.com/photo-1559454403-b8fb88521f11?auto=format&fit=crop&w=800&q=85"
    },
    {
        id: 2,
        name: "Wooden Learning Blocks",
        price: 1299,
        category: "Educational Toys",
        image: "https://images.unsplash.com/photo-1599623560574-39d485900c95?auto=format&fit=crop&w=800&q=85"
    },
    {
        id: 3,
        name: "Little Kitchen Play Set",
        price: 1599,
        category: "Pretend Play",
        image: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=85"
    },
    {
        id: 4,
        name: "Wooden Stacking Toy",
        price: 749,
        category: "Wooden Toys",
        image: "https://images.unsplash.com/photo-1560961911-ba7ef651a56c?auto=format&fit=crop&w=800&q=85"
    }
];

function Toys() {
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
        <div className="toys-page">

            <div className="toys-breadcrumb">
                <a href="/">Home</a> / Toys
            </div>

            <section className="toys-hero">
                <div className="toys-hero-content">
                    <span>✧ LITTLE MOMENTS OF JOY ✧</span>
                    <h1>
                        A World of <em>Little Wonders.</em>
                    </h1>
                    <p>
                        Thoughtfully selected toys that inspire imagination,
                        encourage discovery and make every little moment magical.
                    </p>
                    <a href="#toy-products">
                        Explore the Toys Collection ↗
                    </a>
                </div>
            </section>

            <section className="toys-collection" id="toy-products">

                <div className="toys-heading">
                    <span>PLAY • LEARN • DISCOVER</span>
                    <h2>Little Toys, Big Adventures</h2>
                    <p>
                        Beautiful discoveries for curious little minds.
                    </p>
                </div>

                <div className="toys-toolbar">

                    <div className="toy-filters">
                        {[
                            "All",
                            "Soft Toys",
                            "Educational Toys",
                            "Pretend Play",
                            "Wooden Toys"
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

                <div className="toy-product-grid">

                    {filteredProducts.map(product => (
                        <article className="toy-product-card" key={product.id}>

                            <div className="toy-product-image">
                                <img
                                    src={product.image}
                                    alt={product.name}
                                />

                                <button
                                    className="toy-wishlist"
                                    onClick={() => toggleWishlist(product.id)}
                                    aria-label="Toggle wishlist"
                                >
                                    {wishlist.includes(product.id) ? "♥" : "♡"}
                                </button>
                            </div>

                            <span className="toy-category">
                                {product.category}
                            </span>

                            <h3>{product.name}</h3>

                            <p className="toy-price">
                                ₹{product.price.toLocaleString("en-IN")}
                            </p>

                            <button
                                className="YOUR_EXISTING_BUTTON_CLASS"
                                onClick={() => navigate(`/static-product/toys/${product.id}`)}
                            >
                                View Product
                            </button>
                        </article>
                    ))}

                </div>

            </section>
        </div>
    );
}

export default Toys;

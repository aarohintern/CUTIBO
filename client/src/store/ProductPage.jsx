
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { errMsg } from '../shared/api';
import { useCart } from './CartContext';
import './ProductPage.css';

const formatPrice = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

export default function ProductPage() {
  const { slug } = useParams();
  const nav = useNavigate();
  const { add } = useCart();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [error, setError] = useState('');
  const [selectedImage, setSelectedImage] = useState(0);
  const [size, setSize] = useState('');
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState('details');

  useEffect(() => {
    let active = true;

    setProduct(null);
    setRelated([]);
    setError('');
    setSelectedImage(0);
    setSize('');
    setQty(1);

    api.get(`/products/${slug}`)
      .then(async (response) => {
        if (!active) return;

        const data = response.data;
        setProduct(data);

        if (data.category_slug) {
          try {
            const relatedResponse = await api.get(
              `/products?category=${encodeURIComponent(data.category_slug)}&limit=5`
            );

            if (active) {
              const items = relatedResponse.data.items || [];
              setRelated(
                items.filter((item) => item.id !== data.id).slice(0, 4)
              );
            }
          } catch {
            if (active) setRelated([]);
          }
        }
      })
      .catch((err) => {
        if (active) setError(errMsg(err));
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (error) {
    return (
      <div className="product-message">
        <h2>Unable to load product</h2>
        <p>{error}</p>
        <Link to="/shop">Continue shopping</Link>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="product-message">
        <p>Loading product...</p>
      </div>
    );
  }

  const images = Array.isArray(product.images)
    ? product.images.filter(Boolean)
    : [];

  const sizes = Array.isArray(product.sizes)
    ? product.sizes
    : [];

  const price = Number(product.price || 0);
  const mrp = Number(product.mrp || 0);
  const stock = Number(product.stock || 0);

  const discount = mrp > price
    ? Math.round(((mrp - price) / mrp) * 100)
    : 0;

  const lowStock = stock > 0 && stock <= 3;
  const needSize = sizes.length > 0 && !size;

  const specifications = [
    ['Product Name', product.name],
    ['Category', product.category_name],
    ['Recommended Age', product.age_group],
    ['Gender', product.gender],
    ['Material', product.material],
    ['Brand', product.brand],
    ['Maximum Weight Capacity', product.maximum_weight_capacity],
    ['Colours', Array.isArray(product.colors) ? product.colors.join(', ') : product.colors],
    ['Music & Lights', product.music_and_lights],
    ['Usage', product.usage],
  ].filter(([, value]) => value !== undefined && value !== null && value !== '');

  const addToCart = (goToCart = false) => {
    if (stock <= 0) {
      setError('Sorry, this product is currently out of stock.');
      return;
    }

    if (needSize) {
      setError('Please select a size before continuing.');
      return;
    }

    if (qty > stock) {
      setError(`Only ${stock} items are available.`);
      return;
    }

    setError('');

    add({
      product_id: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: images[selectedImage] || null,
      size: size || null,
      qty,
      stock,
    });

    if (goToCart) {
      nav('/cart');
    }
  };

  // Navigate to a related product and return to the top.
  const viewRelatedProduct = (item) => {
    if (!item?.slug) return;

    nav(`/product/${item.slug}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="cutibo-product-page">

      {/* Breadcrumb */}
      <div className="product-breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link
          to={product.category_slug
            ? `/shop?category=${product.category_slug}`
            : '/shop'}
        >
          {product.category_name || 'Shop'}
        </Link>
        <span>/</span>
        <span className="breadcrumb-current">{product.name}</span>
      </div>

      {/* Main product section */}
      <section className="product-main">

        {/* Product images */}
        <div className="product-gallery">

          <div className="product-main-image">
            {images.length > 0 ? (
              <img
                src={images[selectedImage]}
                alt={`${product.name} - View ${selectedImage + 1}`}
              />
            ) : (
              <div className="product-image-placeholder">
                No product image available
              </div>
            )}

            {discount > 0 && (
              <span className="product-image-discount">
                -{discount}%
              </span>
            )}
          </div>

          {images.length > 1 && (
            <div className="product-thumbnails">
              {images.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  className={selectedImage === index ? 'active' : ''}
                  onClick={() => setSelectedImage(index)}
                  aria-label={`View product image ${index + 1}`}
                >
                  <img src={image} alt={`${product.name} view ${index + 1}`} />
                </button>
              ))}
            </div>
          )}

          <p className="gallery-caption">
            {product.name} — View {selectedImage + 1}
          </p>
        </div>

        {/* Product information */}
        <div className="product-information">

          <div className="product-labels">
            {product.category_name && (
              <span>{product.category_name}</span>
            )}
            {product.gender && <span>{product.gender}</span>}
            {product.age_group && <span>{product.age_group}</span>}
          </div>

          <h1>{product.name}</h1>

          <div className="product-price-area">
            <span className="product-current-price">
              {formatPrice(price)}
            </span>

            {mrp > price && (
              <>
                <span className="product-original-price">
                  {formatPrice(mrp)}
                </span>
                <span className="product-save">
                  SAVE {discount}%
                </span>
              </>
            )}
          </div>

          <p className="product-tax-note">
            Inclusive of all taxes
          </p>

          <div className="product-delivery">
            <span className="delivery-icon">✦</span>
            <div>
              <strong>Free Delivery</strong>
              <p>Enjoy complimentary delivery on your purchase.</p>
            </div>
          </div>

          {product.description && (
            <p className="product-description">
              {product.description}
            </p>
          )}

          {lowStock && (
            <div className="product-low-stock">
              <span className="stock-dot" />
              ALMOST SOLD OUT - ONLY {stock} LEFT!
            </div>
          )}

          {stock === 0 && (
            <div className="product-out-stock">
              Currently out of stock
            </div>
          )}

          {/* Size selection */}
          {sizes.length > 0 && (
            <div className="product-size-section">
              <div className="size-heading">
                <span>Select Size</span>
              </div>

              <div className="product-size-options">
                {sizes.map((item) => (
                  <button
                    type="button"
                    key={item}
                    className={size === item ? 'selected' : ''}
                    onClick={() => {
                      setSize(item);
                      setError('');
                    }}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div className="product-quantity-section">
            <span>Quantity</span>

            <div className="product-quantity-control">
              <button
                type="button"
                onClick={() => setQty((current) => Math.max(1, current - 1))}
                disabled={qty <= 1}
                aria-label="Decrease quantity"
              >
                −
              </button>

              <span>{qty}</span>

              <button
                type="button"
                onClick={() => setQty((current) => Math.min(stock, current + 1))}
                disabled={qty >= stock || stock === 0}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
          </div>

          {error && (
            <p className="product-action-error" role="alert">
              {error}
            </p>
          )}

          {/* Purchase buttons */}
          <div className="product-purchase-buttons">
            <button
              type="button"
              className="add-to-bag-button"
              disabled={stock === 0}
              onClick={() => addToCart(false)}
            >
              Add to Bag
            </button>

            <button
              type="button"
              className="buy-now-button"
              disabled={stock === 0}
              onClick={() => addToCart(true)}
            >
              Buy it Now
            </button>
          </div>

          {/* Policy highlights */}
          <div className="product-policy-highlights">
            <div>
              <span className="policy-icon">↺</span>
              <strong>No Returns</strong>
              <p>Or Size Exchanges</p>
            </div>

            <div>
              <span className="policy-icon">◇</span>
              <strong>Damage Replacement</strong>
              <p>Within 48 Hours</p>
            </div>
          </div>
        </div>
      </section>

      {/* Product information tabs */}
      <section className="product-details-section">

        <div className="product-detail-tabs">
          <button
            type="button"
            className={activeTab === 'details' ? 'active' : ''}
            onClick={() => setActiveTab('details')}
          >
            Product Details
          </button>

          <button
            type="button"
            className={activeTab === 'specifications' ? 'active' : ''}
            onClick={() => setActiveTab('specifications')}
          >
            Specifications
          </button>

          <button
            type="button"
            className={activeTab === 'shipping' ? 'active' : ''}
            onClick={() => setActiveTab('shipping')}
          >
            Shipping & Returns
          </button>
        </div>

        <div className="product-tab-content">

          {activeTab === 'details' && (
            <div>
              <h3>Product Details</h3>
              <p>{product.description || 'Product information will be updated soon.'}</p>

              <div className="product-specification-list">
                {specifications.map(([label, value]) => (
                  <div key={label}>
                    <span>{label}</span>
                    <strong>{value}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'specifications' && (
            <div>
              <h3>Specifications</h3>

              {specifications.length > 0 ? (
                <div className="product-specification-list">
                  {specifications.map(([label, value]) => (
                    <div key={label}>
                      <span>{label}</span>
                      <strong>{value}</strong>
                    </div>
                  ))}
                </div>
              ) : (
                <p>Detailed specifications will be updated soon.</p>
              )}
            </div>
          )}

          {activeTab === 'shipping' && (
            <div>
              <h3>Shipping & Returns</h3>

              <div className="shipping-information">
                <div>
                  <strong>Free Delivery</strong>
                  <p>Complimentary delivery as displayed on the product page.</p>
                </div>

                <div>
                  <strong>Returns & Exchanges</strong>
                  <p>No returns or size exchanges on this product.</p>
                </div>

                <div>
                  <strong>Damage Replacement</strong>
                  <p>
                    Report product damage within 48 hours of delivery,
                    subject to the store's replacement policy.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Related products */}
      {related.length > 0 && (
        <section className="discover-section">
          <div className="discover-heading">
            <p>Discover More</p>
            <h2>The Curated Edit</h2>
            <span />
          </div>

          <div className="related-products-grid">
            {related.map((item) => {
              const itemDiscount = Number(item.mrp) > Number(item.price)
                ? Math.round(
                    ((Number(item.mrp) - Number(item.price)) / Number(item.mrp)) * 100
                  )
                : 0;

              return (
                <article className="related-product-card" key={item.id}>
                  <Link to={`/product/${item.slug}`} className="related-image">
                    {item.images?.[0] ? (
                      <img src={item.images[0]} alt={item.name} />
                    ) : (
                      <div className="product-image-placeholder">No image</div>
                    )}

                    {itemDiscount > 0 && (
                      <span className="related-discount">
                        -{itemDiscount}%
                      </span>
                    )}
                  </Link>

                  <div className="related-product-info">
                    <p className="related-category">
                      {item.category_name || product.category_name}
                    </p>

                    <h3>
                      <Link to={`/product/${item.slug}`}>
                        {item.name}
                      </Link>
                    </h3>

                    {item.age_group && (
                      <p className="related-age">{item.age_group}</p>
                    )}

                    <p className="related-free-delivery">
                      FREE DELIVERY
                    </p>

                    <div className="related-price">
                      <strong>{formatPrice(item.price)}</strong>
                      {Number(item.mrp) > Number(item.price) && (
                        <del>{formatPrice(item.mrp)}</del>
                      )}
                    </div>

                    <button
                      type="button"
                      className="related-view-button"
                      onClick={() => viewRelatedProduct(item)}
                      disabled={!item.slug}
                    >
                      View Product
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

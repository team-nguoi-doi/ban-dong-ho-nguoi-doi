import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../../hooks/hooks';
import { fetchUserWishlist, removeFromWishlist } from '../wishlistSlice';
import { useAddToCartHero } from "../../cart/useAddToCartHero.ts";
import { formatPrice } from "../../cart";

export const Wishlist: React.FC = () => {
    const dispatch = useAppDispatch();
    const addToCartChecked = useAddToCartHero();

    const { items: wishlist = [], loading, error } = useAppSelector(
        (state) => state.wishlist || { items: [], loading: false, error: null }
    );

    useEffect(() => {
        dispatch(fetchUserWishlist());
    }, [dispatch]);

    const handleRemoveItem = (id: string) => {
        dispatch(removeFromWishlist(id));
    };

    if (loading) return <div className="wishlist-loading"><p>Loading your wishlist...</p></div>;
    if (error) return <div className="wishlist-error"><p className="account__error">{error}</p></div>;

    return (
        <div className="wishlist-page">
            <div className="wishlist__header">
                <h2>My wishlist ({wishlist?.length || 0})</h2>
                <p>Save your favorite timepieces and access them anytime.</p>
            </div>

            {(!wishlist || wishlist.length === 0) ? (
                <div className="wishlist__empty">
                    <p>Your wishlist is currently empty.</p>
                </div>
            ) : (
                <div className="wishlist-list-luxury">
                    {wishlist.map((item) => {
                        const productId = item.productId || (item.watchId ? String(item.watchId) : item.id);
                        const detailUrl = `/products/${productId}`;

                        return (
                            <div key={item.id} className="wishlist-item-row">
                                <Link to={detailUrl} className="wishlist-item__img-box">
                                    <img
                                        src={item.image}
                                        alt={item.productName}
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).src =
                                                'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200';
                                        }}
                                    />
                                </Link>

                                <div className="wishlist-item__details">
                                    <div className="wishlist-item__header">
                                        <div>
                                            <Link to={detailUrl} className="wishlist-item__title-link">
                                                <h4 className="product-title">{item.productName}</h4>
                                            </Link>
                                            {item.referenceNumber && (
                                                <span className="product-code">PRODUCT CODE: {item.referenceNumber}</span>
                                            )}
                                        </div>
                                        <button
                                            type="button"
                                            className="btn-remove-link"
                                            onClick={() => handleRemoveItem(item.id)}
                                        >
                                            Remove
                                        </button>
                                    </div>

                                    <div className="wishlist-item__bottom">
                                        <div className="product-price">
                                            {formatPrice(item.price)}
                                        </div>
                                        <button
                                            type="button"
                                            className="btn-add-to-bag"
                                            disabled={!item.inStock}
                                            onClick={() =>
                                                addToCartChecked({
                                                    productId,
                                                    name: item.productName,
                                                    image: item.image,
                                                    price: item.price,
                                                }, 1)
                                            }
                                        >
                                            {item.inStock ? 'ADD TO SHOPPING BAG' : 'UNAVAILABLE'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};
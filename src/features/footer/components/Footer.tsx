import { Link } from 'react-router-dom';
import logo from '../../../assets/images/header-logo/viren-logo.png';
import './Footer.css';

export default function Footer() {
    return (
        <footer className="footer">
            <div className="footer__inner">
                <div className="footer__brand">
                    <img src={logo} alt="Viren Watch" className="footer__logo" />
                    <p className="footer__tagline">
                        Authentic watches, elegantly designed for every moment.
                    </p>
                </div>

                <nav className="footer__col" aria-label="Products">
                    <h4 className="footer__heading">Products</h4>
                    <Link to="/products">All watches</Link>
                    <Link to="/products?gender=HIM">Men&apos;s watches</Link>
                    <Link to="/products?gender=HER">Women&apos;s watches</Link>
                    <Link to="/products?isNew=true">New arrivals</Link>
                </nav>

                <nav className="footer__col" aria-label="Account">
                    <h4 className="footer__heading">Account</h4>
                    <Link to="/account">My account</Link>
                    <Link to="/account/orders">Orders</Link>
                    <Link to="/account/wishlist">Wishlist</Link>
                    <Link to="/cart">Cart</Link>
                </nav>

                <div className="footer__col">
                    <h4 className="footer__heading">Contact</h4>
                    <span>Hotline: 0123 456 789</span>
                    <span>Email: support@virenwatch.vn</span>
                    <span>8:00 - 21:00, Monday - Sunday</span>
                </div>
            </div>

            <div className="footer__bottom">
                © {new Date().getFullYear()} Viren Watch. All rights reserved.
            </div>
        </footer>
    );
}
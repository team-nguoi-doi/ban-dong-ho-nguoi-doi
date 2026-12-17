import { useCallback, useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import logo from '../../../assets/images/header-logo/viren-logo.png'
import './Header.css'
import {useAppDispatch, useAppSelector} from "../../../hooks/hooks.ts";
import {Link, useNavigate} from "react-router-dom";
import {logout} from "../../auth/authSlice.ts";
import {fetchWatches} from "../../products";
import serpentiWhiteGold from '../../../assets/images/home-new/home-new-1.avif'
import serpentiWhiteGoldCloseUp from '../../../assets/images/home-new/home-new-2.avif'
import serpentiCaseback from '../../../assets/images/home-new/home-new-5.avif'
import serpentiMalachite from '../../../assets/images/home-new/home-new-6.avif'
import octoSteel from '../../../assets/images/home-new/home-new-7.avif'
import octoGold from '../../../assets/images/home-new/home-new-8.avif'
import type { Watch } from '../../products/utils/types.ts'
import { formatPrice } from '../../cart'

export const SEARCH_IMAGES: Record<string, string[]> = {
    'watch-5': [serpentiMalachite],
    'watch-7': [serpentiWhiteGold, serpentiWhiteGoldCloseUp, serpentiCaseback],
    'watch-9': [octoSteel],
    'watch-10': [octoGold],
}

export const POPULAR_WATCH_IDS = [
    'watch-5',
    'watch-7',
    'watch-9',
    'watch-10',
    'watch-6',
    'watch-12',
    'watch-1',
    'watch-4',
]

export type Suggestion = { label: string; to: string }

const GENDER_LABEL: Record<string, string> = { HIM: "Men's", HER: "Women's" }

const MAX_WATCHES = 5
const MAX_COLLECTIONS = 5

const STATIC_COLLECTIONS: Suggestion[] = [
    { label: "Men's watches", to: '/products?gender=HIM' },
    { label: "Women's watches", to: '/products?gender=HER' },
    { label: 'New arrivals', to: '/products?isNew=true' },
]

const normalize = (text: string) => ' ' + text.toLowerCase().replace(/['’]/g, '')
const matchesWord = (label: string, query: string) =>
    normalize(label).includes(' ' + query.replace(/['’]/g, ''))

const titleCase = (text: string) =>
    text.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase())

export function getWatchSuggestions(watches: Watch[], query: string): Suggestion[] {
    return watches
        .filter(
            (w) =>
                w.name.toLowerCase().includes(query) ||
                w.collection?.toLowerCase().includes(query) ||
                matchesWord(GENDER_LABEL[w.gender?.toUpperCase()] ?? '', query)
        )
        .slice(0, MAX_WATCHES)
        .map((w) => ({ label: w.name, to: `/products/${w.id}` }))
}

export function getCollectionSuggestions(watches: Watch[], query: string): Suggestion[] {
    const fromData = [...new Set(watches.map((w) => w.collection).filter(Boolean))].map((c) => ({
        label: titleCase(c),
        to: `/products?collection=${encodeURIComponent(c)}`,
    }))
    return [...STATIC_COLLECTIONS, ...fromData]
        .filter((s) => matchesWord(s.label, query))
        .slice(0, MAX_COLLECTIONS)
}

type SearchCarouselProps = {
    items: Watch[]
    onNavigate: () => void
    popular?: boolean
}

const MAX_THUMBS = 6

const sentence = (text?: string) => {
    if (!text) return ''
    const lower = text.toLowerCase()
    return lower.charAt(0).toUpperCase() + lower.slice(1)
}

const describe = (w: Watch) =>
    [w.caseSize, w.movement, w.caseMaterial].filter(Boolean).map(sentence).join(' - ')

function SearchCard({ watch, onNavigate, popular }: { watch: Watch; onNavigate: () => void; popular?: boolean }) {
    const [active, setActive] = useState(0)
    const [hovered, setHovered] = useState(false)

    const images = SEARCH_IMAGES[watch.id] ?? watch.images ?? []
    const hasMany = images.length > 1
    const thumbs = images.slice(0, MAX_THUMBS)
    const extra = images.length - thumbs.length
    const to = `/products/${watch.id}`

    return (
        <li
            className="sp-card"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => {
                setHovered(false)
                setActive(0)
            }}
            onFocus={() => setHovered(true)}
            onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHovered(false)
            }}
        >
            <div className="sp-card__media">
                <Link to={to} onClick={onNavigate} className="sp-card__img-link" tabIndex={-1} aria-hidden="true">
                    <img src={images[active]} alt="" loading="lazy" className={watch.id in SEARCH_IMAGES ? 'is-wide' : undefined} />
                </Link>
                {popular ? (
                    <span className="sp-card__tag">Best Seller</span>
                ) : (
                    watch.isNew && <span className="sp-card__tag">New</span>
                )}

                {hasMany && hovered && (
                    <button
                        type="button"
                        className="sp-card__next"
                        onClick={() => setActive((i) => (i + 1) % images.length)}
                        aria-label="Next image"
                    >
                        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M9 5l7 7-7 7" />
                        </svg>
                    </button>
                )}
            </div>

            {hasMany && hovered && (
                <div className="sp-card__thumbs">
                    {thumbs.map((src, i) => (
                        <button
                            key={src + i}
                            type="button"
                            className={`sp-card__thumb ${i === active ? 'is-active' : ''}`}
                            onClick={() => setActive(i)}
                            aria-label={`View image ${i + 1}`}
                            aria-current={i === active}
                        >
                            <img src={src} alt="" loading="lazy" />
                        </button>
                    ))}
                    {extra > 0 && <span className="sp-card__more">+{extra}</span>}
                </div>
            )}

            <Link to={to} onClick={onNavigate} className="sp-card__info">
                <h4 className="sp-card__name">{watch.name}</h4>
                <p className="sp-card__desc">{describe(watch)}</p>
                <p className="sp-card__price">{formatPrice(watch.price)}</p>
            </Link>
        </li>
    )
}

function SearchCarousel({ items, onNavigate, popular = false }: SearchCarouselProps) {
    const trackRef = useRef<HTMLUListElement>(null)
    const [bar, setBar] = useState({ width: 100, left: 0, atStart: true, atEnd: true })

    const update = useCallback(() => {
        const el = trackRef.current
        if (!el) return
        const { scrollLeft, scrollWidth, clientWidth } = el
        if (scrollWidth <= clientWidth + 1) {
            setBar({ width: 100, left: 0, atStart: true, atEnd: true })
            return
        }
        setBar({
            width: (clientWidth / scrollWidth) * 100,
            left: (scrollLeft / scrollWidth) * 100,
            atStart: scrollLeft <= 1,
            atEnd: scrollLeft + clientWidth >= scrollWidth - 1,
        })
    }, [])

    useEffect(() => {
        const el = trackRef.current
        if (!el) return
        el.scrollTo({ left: 0 })
        update()
        const observer = new ResizeObserver(update)
        observer.observe(el)
        return () => observer.disconnect()
    }, [items, update])

    const scrollPage = (dir: 1 | -1) => {
        const el = trackRef.current
        if (!el) return
        el.scrollBy({ left: dir * el.clientWidth, behavior: 'smooth' })
    }

    if (items.length === 0) {
        return <p className="sp-empty">No products found. Try another keyword.</p>
    }

    const overflow = bar.width < 100

    return (
        <div className="sp-carousel">
            <ul className="sp-carousel__track" ref={trackRef} onScroll={update}>
                {items.map((w) => (
                    <SearchCard key={w.id} watch={w} onNavigate={onNavigate} popular={popular} />
                ))}
            </ul>

            {overflow && (
                <div className="sp-carousel__controls">
                    <div className="sp-carousel__bar" aria-hidden="true">
                        <span style={{ width: `${bar.width}%`, left: `${bar.left}%` }} />
                    </div>
                    <div className="sp-carousel__arrows">
                        <button type="button" onClick={() => scrollPage(-1)} disabled={bar.atStart} aria-label="Previous">
                            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M15 5l-7 7 7 7" />
                            </svg>
                        </button>
                        <button type="button" onClick={() => scrollPage(1)} disabled={bar.atEnd} aria-label="Next">
                            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M9 5l7 7-7 7" />
                            </svg>
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}

export type Page = 'home' | 'login' | 'register' | 'contact' | 'favorites' | 'cart'

type HeaderProps = {
    cartCount?: number
    transparent?: boolean
    onNavigate?: (page: Page) => void
}

function Header({ cartCount = 0, transparent = false }: HeaderProps) {
    const [searchOpen, setSearchOpen] = useState(false)
    const [menuOpen, setMenuOpen] = useState(false)
    const [keyword, setKeyword] = useState('')
    const [scrolled, setScrolled] = useState(false)

    const [theme, setTheme] = useState<'light' | 'dark'>(() => {
        const saved = localStorage.getItem('theme');
        if (saved === 'light' || saved === 'dark') return saved;
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    });

    const [searchHistory, setSearchHistory] = useState<string[]>(() => {
        return JSON.parse(localStorage.getItem("searchHistory") || "[]");
    });

    const saveSearchHistory = (value: string) => {
        const searchTerm = value.trim();
        if(!searchTerm) return;

        const updateHistory = [
            searchTerm,
            ...searchHistory.filter(
                item => item.toLowerCase() !== searchTerm.toLowerCase()
            )
        ].slice(0, 5);

        setSearchHistory(updateHistory);
        localStorage.setItem("searchHistory", JSON.stringify(updateHistory));
    }

    const removeSearchHistory = (value: string) => {
        const updateHistory = searchHistory.filter(
            item => item !== value
        );

        setSearchHistory(updateHistory);
        localStorage.setItem("searchHistory", JSON.stringify(updateHistory));
    }

    const clearSearchHistory = () => {
        setSearchHistory([]);
        localStorage.removeItem("searchHistory");
    }

    const handleHistoryClick = (value: string) => {
        setKeyword(value);
    }

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
    };

    const inputRef = useRef<HTMLInputElement>(null)
    const accountRef = useRef<HTMLDivElement>(null)
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const { isInitialized, isAuthenticated, user } = useAppSelector((state) => state.auth);
    const watches = useAppSelector((state) => state.products.items);
    const query = keyword.trim().toLowerCase();
    const popularItems = POPULAR_WATCH_IDS
        .map((id) => watches.find((w) => w.id === id))
        .filter((w): w is NonNullable<typeof w> => Boolean(w));
    const watchSuggestions = query ? getWatchSuggestions(watches, query) : [];
    const collectionSuggestions = query ? getCollectionSuggestions(watches, query) : [];
    const hasSuggestions = watchSuggestions.length > 0 || collectionSuggestions.length > 0;
    useEffect(() => {
        if (searchOpen && watches.length === 0) dispatch(fetchWatches());
    }, [searchOpen, watches.length, dispatch]);
    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 10)
        handleScroll()
        window.addEventListener('scroll', handleScroll, { passive: true })
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])
    useEffect(() => {
        if (!searchOpen) return
        inputRef.current?.focus()
        document.body.style.overflow = 'hidden'
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setSearchOpen(false)
        }
        window.addEventListener('keydown', handleKey)
        return () => {
            document.body.style.overflow = ''
            window.removeEventListener('keydown', handleKey)
        }
    }, [searchOpen])
    useEffect(() => {
        if (!menuOpen) return
        const handleClick = (e: MouseEvent) => {
            if (!accountRef.current?.contains(e.target as Node)) setMenuOpen(false)
        }
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setMenuOpen(false)
        }
        document.addEventListener('mousedown', handleClick)
        window.addEventListener('keydown', handleKey)
        return () => {
            document.removeEventListener('mousedown', handleClick)
            window.removeEventListener('keydown', handleKey)
        }
    }, [menuOpen])

    const submitSearch = (value: string) => {
        const text = value.trim();
        if (!text) return;

        saveSearchHistory(keyword);

        navigate(`/products?search=${encodeURIComponent(text)}`);
        setSearchOpen(false);
        setKeyword('');
    }

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault()
        submitSearch(keyword)
    }
    const overlay = transparent && !scrolled && !searchOpen && !menuOpen
    const closeAll = () => {
        setSearchOpen(false);
        setMenuOpen(false);
    }
    function handleLogout() {
        closeAll();
        dispatch(logout());
    }

    return (
        <header className={`header ${transparent ? 'header--float' : ''} ${overlay ? 'header--overlay' : ''}`}>
            <div className="header__main">
                <div className="header__top">
                    <Link to="/" onClick={closeAll} className="header__logo" aria-label="Viren Watch - Trang chủ">
                        <img src={logo} alt="" className="header__logo-img" />
                        <span className="header__logo-text">VIREN WATCH</span>
                    </Link>
                    <nav className="header__side--right" aria-label="Tài khoản">
                        <button
                            type="button"
                            className="header__icon-btn"
                            aria-label="Search"
                            aria-expanded={searchOpen}
                            onClick={() => {
                                setMenuOpen(false)
                                setSearchOpen((open) => !open)
                            }}
                        >
                            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                                <circle cx="11" cy="11" r="7" />
                                <path d="M20 20l-4-4" />
                            </svg>
                        </button>

                        <Link to="/contact" onClick={closeAll} className="header__icon-btn" aria-label="Liên hệ" title="Liên hệ">
                            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor"
                                 strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <rect x="3" y="5" width="18" height="14" rx="2" />
                                <path d="M3 7l9 6 9-6" />
                            </svg>
                        </Link>

                        <button
                            type="button"
                            className="header__icon-btn"
                            onClick={toggleTheme}
                            aria-label={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
                            title={theme === 'dark' ? 'Giao diện sáng' : 'Giao diện tối'}
                        >
                            {theme === 'dark' ? (
                                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <circle cx="12" cy="12" r="4" />
                                    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
                                </svg>
                            ) : (
                                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                                </svg>
                            )}
                        </button>

                        {isInitialized && isAuthenticated && (
                            <>
                                <Link to="/account/wishlist" onClick={closeAll} className="header__icon-btn" aria-label="Yêu thích" title="Yêu thích">
                                    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
                                        <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
                                    </svg>
                                </Link>
                                <Link to="/cart" onClick={closeAll} className="header__icon-btn header__icon-btn--cart" aria-label={`Giỏ hàng, ${cartCount} sản phẩm`} title="Giỏ hàng">
                                    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
                                        <path d="M5 8h14l-1 12H6L5 8z" />
                                        <path d="M9 8V6a3 3 0 0 1 6 0v2" />
                                    </svg>
                                    {cartCount > 0 && <span className="header__badge">{cartCount}</span>}
                                </Link>
                            </>
                        )}
                        {isInitialized && (
                            <div className="header__account" ref={accountRef}>
                                <button
                                    type="button"
                                    className={`header__icon-btn ${isAuthenticated ? 'header__icon-btn--user' : ''}`}
                                    aria-label="Tài khoản"
                                    aria-haspopup="menu"
                                    aria-expanded={menuOpen}
                                    title="Tài khoản"
                                    onClick={() => {
                                        setSearchOpen(false)
                                        setMenuOpen((open) => !open)
                                    }}
                                >
                                    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                                        <circle cx="12" cy="8" r="4" />
                                        <path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" />
                                    </svg>
                                </button>

                                {menuOpen && (
                                    <div className="header__menu" role="menu">
                                        {isAuthenticated ? (
                                            <>
                                                <p className="header__menu-hello">Xin chào,</p>
                                                <p className="header__menu-name">{user?.fullName}</p>
                                                <Link to="/account" onClick={closeAll} className="header__menu-item" role="menuitem">Tài khoản của tôi</Link>
                                                <Link to="/account/orders" onClick={closeAll} className="header__menu-item" role="menuitem">Đơn hàng</Link>
                                                <Link to="/account/wishlist" onClick={closeAll} className="header__menu-item" role="menuitem">Yêu thích</Link>
                                                <button type="button" className="header__menu-btn header__menu-btn--outline" onClick={handleLogout} role="menuitem">
                                                    Đăng xuất
                                                </button>
                                            </>
                                        ) : (
                                            <>
                                                <p className="header__menu-title">Chào mừng đến VIREN WATCH</p>
                                                <p className="header__menu-desc">Đăng nhập để theo dõi đơn hàng, yêu thích và giỏ hàng của bạn.</p>
                                                <Link to="/login" onClick={closeAll} className="header__menu-btn header__menu-btn--primary" role="menuitem">
                                                    Đăng nhập
                                                </Link>
                                                <Link to="/register" onClick={closeAll} className="header__menu-btn header__menu-btn--outline" role="menuitem">
                                                    Đăng ký
                                                </Link>
                                            </>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                    </nav>
                </div>
            </div>
            {searchOpen && (
                <div className="search-panel" role="dialog" aria-modal="true" aria-label="Search">
                    <button type="button" className="search-panel__close" onClick={() => setSearchOpen(false)} aria-label="Close search">
                        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                            <path d="M5 5l14 14M19 5L5 19" />
                        </svg>
                    </button>

                    <div className="search-panel__inner">
                        <h2 className="search-panel__title">What are you looking for?</h2>

                        <form className="search-panel__form" onSubmit={handleSubmit} role="search">
                            <div className="search-panel__field">
                                <input
                                    ref={inputRef}
                                    type="search"
                                    className="search-panel__input"
                                    placeholder="Search"
                                    value={keyword}
                                    onChange={(e) => setKeyword(e.target.value)}
                                    autoComplete="off"
                                />
                                {keyword && (
                                    <button
                                        type="button"
                                        className="search-panel__clear"
                                        onClick={() => {
                                            setKeyword('')
                                            inputRef.current?.focus()
                                        }}
                                        aria-label="Clear search"
                                    >
                                        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                                            <path d="M5 5l14 14M19 5L5 19" />
                                        </svg>
                                    </button>
                                )}
                                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                                    <circle cx="11" cy="11" r="7" />
                                    <path d="M20 20l-4-4" />
                                </svg>

                                {query && hasSuggestions && (
                                    <div className="search-suggest" role="listbox" aria-label="Search suggestions">
                                        {watchSuggestions.length > 0 && (
                                            <div className="search-suggest__group">
                                                <p className="search-suggest__title">Watches</p>
                                                {watchSuggestions.map((item) => (
                                                    <Link
                                                        key={item.to}
                                                        to={item.to}
                                                        className="search-suggest__link"
                                                        onClick={() => { setKeyword(''); closeAll() }}
                                                    >
                                                        {item.label}
                                                    </Link>
                                                ))}
                                            </div>
                                        )}
                                        {collectionSuggestions.length > 0 && (
                                            <div className="search-suggest__group">
                                                <p className="search-suggest__title">Collections</p>
                                                {collectionSuggestions.map((item) => (
                                                    <Link
                                                        key={item.to}
                                                        to={item.to}
                                                        className="search-suggest__link"
                                                        onClick={() => { setKeyword(''); closeAll() }}
                                                    >
                                                        {item.label}
                                                    </Link>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                            <button type="submit" className="search-panel__submit" disabled={!keyword.trim()}>
                                Search
                            </button>
                        </form>

                        {searchHistory.length > 0 && (
                            <div className="search-history">

                                <div className="search-panel__heading">
                                    <h3>Recent searches</h3>

                                    <button
                                        type="button"
                                        className="search-history__clear"
                                        onClick={clearSearchHistory}
                                    >
                                        Clear all
                                    </button>
                                </div>

                                <ul className="search-history__list">
                                    {searchHistory.map((item, index) => (
                                        <li key={`${item}-${index}`}>
                                            <button
                                                type="button"
                                                className="search-history__item"
                                                onClick={() => handleHistoryClick(item)}
                                            >
                                                <svg
                                                    viewBox="0 0 24 24"
                                                    width="17"
                                                    height="17"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="1.6"
                                                >
                                                    <circle cx="12" cy="12" r="9" />
                                                    <path d="M12 7v5l3 2" />
                                                </svg>

                                                <span>{item}</span>
                                            </button>

                                            <button
                                                type="button"
                                                className="search-history__remove"
                                                onClick={() => removeSearchHistory(item)}
                                                aria-label={`Remove ${item}`}
                                            >
                                                &times;
                                            </button>
                                        </li>
                                    ))}
                                </ul>

                            </div>
                        )}

                        <div className="search-panel__heading">
                            <h3>Popular Searches</h3>
                        </div>

                        <SearchCarousel items={popularItems} onNavigate={closeAll} popular />
                    </div>
                </div>
            )}
        </header>
    )
}

export default Header
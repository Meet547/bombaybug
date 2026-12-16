import { NavLink, Link } from 'react-router-dom'

function Navbar() {
  return (
    <section className="website-header-section">
      <div className="website-header-wrap">
        <div className="w-layout-blockcontainer website-wrapper w-container">
          <div className="website-header-inner">
            <div className="website-logo-wrap">
              <Link to="/" className="website-logo w-inline-block">
                <img
                  src="https://cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/67c15a227f705a5a2a40cdff_faviocn32.png"
                  loading="lazy"
                  width="32"
                  height="32"
                  alt="Logo"
                  className="website-logo-img"
                />
              </Link>
            </div>
            <div className="website-menu-wrap">
              <div className="web-menu">
                <NavLink to="/about" className="web-menu-link w-inline-block">
                  <div className="webmenu-text">about</div>
                </NavLink>
                <NavLink to="/work" className="web-menu-link w-inline-block">
                  <div className="webmenu-text">work</div>
                </NavLink>
                <NavLink to="/branding" className="web-menu-link w-inline-block">
                  <div className="webmenu-text">branding</div>
                </NavLink>
                <NavLink to="/web-digital" className="web-menu-link w-inline-block">
                  <div className="webmenu-text">web &amp; digital</div>
                </NavLink>
                <NavLink to="/design" className="web-menu-link w-inline-block">
                  <div className="webmenu-text">design</div>
                </NavLink>
                <NavLink to="/video" className="web-menu-link w-inline-block">
                  <div className="webmenu-text">video &amp; motion</div>
                </NavLink>
                <NavLink to="/contact-us" className="web-menu-link w-inline-block">
                  <div className="webmenu-text">contact</div>
                </NavLink>
              </div>
              <div className="web-menu mobile">
                <NavLink to="/about" className="web-menu-link mob w-inline-block">
                  <div className="webmenu-text">about</div>
                </NavLink>
                <NavLink to="/work" className="web-menu-link mob w-inline-block">
                  <div className="webmenu-text">work</div>
                </NavLink>
                <NavLink to="/contact-us" className="web-menu-link mob w-inline-block">
                  <div className="webmenu-text">contact</div>
                </NavLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Navbar
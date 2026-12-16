import { NavLink } from 'react-router-dom'

function Home() {
  return (
    <>
      <section className="website-hero-section">
        <div className="w-layout-blockcontainer website-wrapper medium ps w-container">
          <div className="web-hero-inner">
            <h1 className="h1-title hero-main-title">
              Shaping the <span className="h1-white-span"></span> .<span className="h1-green-span">Vibe</span>
            </h1>
            <div className="web-video-outer hm">
              <div className="web-video-code w-embed w-script">
                <video
                  preload="auto"
                  fetchpriority="high"
                  width="320"
                  height="240"
                  playsInline
                  autoPlay
                  loop
                  muted
                  controls
                  id="hero-video"
                >
                  <source src="https://1811330.fs1.hubspotusercontent-na1.net/hubfs/1811330/lentoagency/Video/2025-Lento-Showcase-Video.mp4" type="video/mp4" />
                  <track kind="captions" src="data:text/vtt;base64,V0VCVlRUCg==" srclang="en" label="English" default />
                </video>
              </div>
              <img
                src="https://cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/67ee763d7836504654082942_Group%20259.webp"
                loading="lazy"
                width="27"
                height="27"
                alt="Top Video arrow"
                className="arrow-show"
              />
              <img
                src="https://cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/67ee763d6751bffa6e6e40b3_Group%20260.webp"
                loading="lazy"
                width="27"
                height="27"
                alt="Bottom Video arrow"
                className="arrow-show bottom"
              />
            </div>
            <div className="web-hero-list">
              <div className="web-hero-list-item">
                <div className="web-hero-list-text">
                  <strong id="time-nyc">09:15</strong> New York
                </div>
              </div>
              <div className="web-hero-list-item">
                <div className="web-hero-list-text">
                  <strong id="time-buenosaires">11:15</strong> Buenos Aires
                </div>
              </div>
              <div className="web-hero-list-item">
                <div className="web-hero-list-text">
                  <strong id="time-london">14:15</strong> London
                </div>
              </div>
              <div className="web-hero-list-item">
                <div className="web-hero-list-text">
                  <strong id="time-sydney">01:15</strong> Sydney
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="home-about-section dark-menu">
        <div className="w-layout-blockcontainer website-wrapper w-container">
          <div className="home-about-inner">
            <div className="home-about-top">
              <div className="home-about-flex">
                <div className="home-about-left">
                  <div className="home-about-left-wrap">
                    <div className="home-about-intro">
                      No ordinary. No shortcuts.
                      <br />
                      Only results, <strong className="bold-text-32">worth the Investments.</strong>
                    </div>
                    <div className="home-about-icon-wrap">
                      <img
                        src="https://cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/68595c44d0f42714d12d2fc8_6855605ccba4f9541e401cd7_67ee7c17530f80beed694125_Lento_Colour_Outlined%20Icon%209%201-p-500.webp"
                        loading="lazy"
                        width="198"
                        height="109"
                        alt="Lento Turtle"
                        className="home-about-icon"
                      />
                    </div>
                  </div>
                </div>
                <div className="home-about-right">
                  <div className="home-about-right-wrap">
                    <h2 className="h2-title short">
                      a global <span className="text-span-51">creative agency</span> built for brands that refuse{' '}
                      <span className="split-text">to blend in.</span>{' '}
                    </h2>
                  </div>
                </div>
              </div>
            </div>
            <div className="home-about-bottom">
              <div className="home-about-flex bottom">
                <div className="home-about-bottom-left">
                  <div className="green-overlay"></div>
                  <div className="home-about-trusted-title">Trusted by</div>
                </div>
                <div className="home-about-bottom-right">
                  <div className="home-about-slider">
                    <div className="home-about-slide">
                      <img
                        src="https://cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/685559b11991c5c9be0c0cb4_67ee7eaac51e4e1860d1bf75_Capa_1.webp"
                        loading="lazy"
                        width="150"
                        height="47"
                        alt="Initiative"
                        className="home-about-slide-logo"
                      />
                    </div>
                    <div className="home-about-slide">
                      <img
                        src="https://cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/68555a63a9c72d4e9618f373_67ee810ce883b869a7ecd568_Capa_1%20(1)-p-500.webp"
                        loading="lazy"
                        width="150"
                        height="19"
                        alt="Mediabrands"
                        className="home-about-slide-logo"
                      />
                    </div>
                    <div className="home-about-slide">
                      <img
                        src="https://cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/68555a63cba4f9541e3ca6d9_67ee810ca6deb89f1dcc529a_Capa_1%20(2).webp"
                        loading="lazy"
                        width="60"
                        height="29"
                        alt="Um"
                        className="home-about-slide-logo small"
                      />
                    </div>
                    <div className="home-about-slide">
                      <img
                        src="https://cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/68555a63b9b4ed9681a02da9_67ee810c379ff73deb7f4d3c_Capa_1%20(3).webp"
                        loading="lazy"
                        width="150"
                        height="42"
                        alt="Manatech"
                        className="home-about-slide-logo"
                      />
                    </div>
                    <div className="home-about-slide">
                      <img
                        src="https://cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/6855592d5de802c7939b639c_67ee810cae919dd22cc9d101_Group%2089.webp"
                        loading="lazy"
                        width="150"
                        height="37"
                        alt="wollem AI"
                        className="home-about-slide-logo"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="algorithm-section">
        <div className="w-layout-blockcontainer website-wrapper w-container">
          <div className="ghost">
            <img src="https://cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/68555915b5e667ab1c6eff7e_67ee975417ed3bd1186f32ba_Magazine%2017.webp" loading="lazy" width="208" height="274" alt="Algorithm Move Image 1" data-feat="1" className="mov__img" />
            <img src="https://cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/68555cd0255975c0465cb74f_67ee97d17730be66f774c058_Magazine%2031.webp" loading="lazy" width="208" height="187" alt="Algorithm Move Image 2" data-feat="2" className="mov__img" />
            <img src="https://cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/6855592ca94943e1d0fe9885_67ee97d20247d59f0eadee34_Magazine%2033.webp" loading="lazy" width="208" height="206" alt="Algorithm Move Image 3" data-feat="3" className="mov__img" />
            <img src="https://cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/6855592dbe90f701003f0b6f_67ee97d299ef9e8b2b4ab2a6_Magazine%2032.webp" loading="lazy" width="208" height="234" alt="Algorithm Move Image 4" data-feat="4" className="mov__img" />
            <img src="https://cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/68555a00f42d1eeb0040839d_67ef7a4294c6eda4e7a31367_Magazine%2034%20(1)-p-500.webp" loading="lazy" width="208" height="240" alt="Algorithm Move Image 5" data-feat="5" className="mov__img" />
            <img src="https://cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/68555cd29cd04a5704f085db_67ef7a42e11bbb25aab5de05_Magazine%2035%20(1)-p-800.webp" loading="lazy" width="208" height="177" alt="Algorithm Move Image 6" data-feat="6" className="mov__img" />
            <img src="https://cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/68555d5e23b99538d26c2b6b_67ef7a427a235e18bc33a92d_Magazine%2036.webp" loading="lazy" width="208" height="132" alt="Algorithm Move Image 7" data-feat="7" className="mov__img" />
            <img src="https://cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/6855592d855b93e5811fea99_67ef7a4233771954c6e4a0c4_Magazine%2037-p-500.webp" loading="lazy" width="208" height="271" alt="Algorithm Move Image 8" data-feat="8" className="mov__img" />
            <img src="https://cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/6855592f182c508deb971ed1_67ef7a42e50273cc90a265de_Magazine%2042-p-500.webp" loading="lazy" width="208" height="276" alt="Algorithm Move Image 9" data-feat="9" className="mov__img" />
            <img src="https://cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/68555cd0d1c9ddbcde7a37f4_67ef7a4294c6eda4e7a31336_Magazine%2038.webp" loading="lazy" width="208" height="183" alt="Algorithm Move Image 10" data-feat="10" className="mov__img" />
            <img src="https://cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/68555d5e71cf335739fe05b7_67ef7a42e50273cc90a265c8_Magazine%2039.webp" loading="lazy" width="208" height="138" alt="Algorithm Move Image 11" data-feat="11" className="mov__img" />
            <img src="https://cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/6855592c94d33ddd1700317e_67ef7a41d895da684ed7d333_Magazine%2040.webp" loading="lazy" width="208" height="307" alt="Algorithm Move Image 12" data-feat="12" className="mov__img" />
            <img src="https://cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/68555915b5e667ab1c6eff7e_67ee975417ed3bd1186f32ba_Magazine%2017.webp" loading="lazy" width="208" height="374" alt="Algorithm Move Image 13" data-feat="13" className="mov__img" />
          </div>
          <div className="algorithm-inner">
            <h2 data-w-id="a9fbee7e-d2a5-c4d5-82e0-088699ad16f2" style={{ opacity: 0 }} className="h2-title green algorthm-header">
              <strong className="bold-text-35">breaking the</strong>
              <span className="text-span-16">
                <strong className="bold-text-33"> predictable</strong>
              </span>
            </h2>
            <div
              data-w-id="ac46fd21-8f8b-812f-7cad-8ddf73d6e338"
              style={{ opacity: 0 }}
              className="algorithm-text"
            >
              Same templates.
              <br />
              Same timelines.
              <br />
              Same “growth hacks” dressed up as ideas.
              <br />
              <br />
              While algorithms reward repetition, we design for resonance.
              <br />
              <br />
              We build work that:
              <br />
              <br />
              feels lived-in, not manufactured
              <br />
              <br />
              carries energy without explaining itself
              <br />
              <br />
              earns attention instead of asking for it
              <br />
              <br />
              If it blends in, it’s not finished.
            </div>
          </div>
        </div>
      </section>

      {/* More sections from index.html can be added here as needed */}
    </>
  )
}

export default Home
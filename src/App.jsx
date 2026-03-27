import { useEffect, useMemo, useRef, useState } from 'react';
import AdminPage from './AdminPage';

// Resolve an image URL stored in DB to a public URL served by our server.
// Handles full URLs, '/uploads/..', 'uploads/..' and bare filenames.
function resolveDbImage(src) {
  if (!src) return '';
  try {
    // if it's already an absolute URL, return as-is
    const u = new URL(src);
    return u.href;
  } catch (_) {
    // not an absolute URL
  }

  // strip any leading slashes
  const cleaned = src.replace(/^\/+/, '').replace(/^uploads\//, '');
  return `/uploads/${cleaned}`;
}

const weddingDate = new Date('2026-03-28T18:00:00+07:00');

const fallbackData = {
  wedding: {
    wedding_date: '2026-03-28 18:00:00',
    hero_title: 'MẠNH HƯNG & HUYỀN TRANG',
    hero_subtitle: 'We get marrieD',
    quote_text: 'Hôn nhân là chuyện cả đời. Yêu người vừa ý, cưới người mình thương.',
    quote_label: 'Hôn nhân là chuyện cả đời',
    welcome_text: 'Chúng mình trân trọng kính mời gia đình và bạn bè đến chung vui trong ngày trọng đại.',
    music_url: 'https://cdn.pixabay.com/download/audio/2022/03/10/audio_2d71b0c2c5.mp3?filename=romantic-piano-ambient-113842.mp3',
  },
  couple: [
    {
      side: 'groom',
      display_name: 'Mạnh Hưng',
      role_label: 'Chú rể',
      avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=900&q=80',
      description: 'Người mang đến sự ấm áp, điềm tĩnh và chân thành trong từng hành trình.',
      couple_prelude: 'Phần tựa cho section couple',
      ornament_note: 'Decorative lines',
    },
    {
      side: 'bride',
      display_name: 'Huyền Trang',
      role_label: 'Cô dâu',
      avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=900&q=80',
      description: 'Người giữ cho những điều nhỏ bé trở nên mềm mại, tinh tế và đầy yêu thương.',
      couple_prelude: 'Phần tựa cho section couple',
      ornament_note: 'Decorative lines',
    },
  ],
  family: [
    {
      side: 'bride_family',
      title: 'Nhà Gái',
      subtitle: 'Gia đình cô dâu',
      notes: 'Ông: Nguyễn Văn An - Chủ tịch HĐQT\nBà: Trần Thị Nhã - Nội trợ',
    },
    {
      side: 'groom_family',
      title: 'Nhà Trai',
      subtitle: 'Gia đình chú rể',
      notes: 'Ông: Lê Minh Quân - Doanh nhân\nBà: Phạm Thu Hằng - Giáo viên',
    },
  ],
  events: [
    {
      title: 'Lễ Vu Quy',
      event_date: 'Thứ Bảy, 28/03/2026',
      event_time: '08:00 - 10:00',
      location_name: 'Tư gia nhà gái, Q. Gò Vấp, TP.HCM',
      map_url: 'https://www.google.com/maps/search/?api=1&query=Tu+gia+nha+gai+Go+Vap+TPHCM',
      icon_key: 'flower',
    },
    {
      title: 'Lễ Thành Hôn',
      event_date: 'Thứ Bảy, 28/03/2026',
      event_time: '11:00 - 12:30',
      location_name: 'Trung tâm tiệc cưới Emerald, TP.HCM',
      map_url: 'https://www.google.com/maps/search/?api=1&query=Trung+tam+tiec+cuoi+Emerald+TPHCM',
      icon_key: 'clock',
    },
    {
      title: 'Tiệc Cưới',
      event_date: 'Thứ Bảy, 28/03/2026',
      event_time: '18:00 - 21:30',
      location_name: 'Sảnh Jasmine, Riverside Palace',
      map_url: 'https://www.google.com/maps/search/?api=1&query=Riverside+Palace+TPHCM',
      icon_key: 'venue',
    },
    {
      title: 'Tiệc Nhà Trai',
      event_date: 'Chủ Nhật, 29/03/2026',
      event_time: '10:30 - 13:00',
      location_name: 'Tư gia nhà trai, Q. 12, TP.HCM',
      map_url: 'https://www.google.com/maps/search/?api=1&query=Tu+gia+nha+trai+Quan+12+TPHCM',
      icon_key: 'music',
    },
  ],
  gallery: [
    { image_url: 'https://images.unsplash.com/photo-1523438097201-512ae7d59f1b?auto=format&fit=crop&w=1200&q=80', title: 'Khoảnh khắc đầu tiên' },
    { image_url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80', title: 'Ánh nhìn dịu dàng' },
    { image_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=1200&q=80', title: 'Nụ cười bên nhau' },
    { image_url: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=1200&q=80', title: 'Bình yên' },
    { image_url: 'https://images.unsplash.com/photo-1529634806980-85c3dd6d34ac?auto=format&fit=crop&w=1200&q=80', title: 'Nhẹ nhàng' },
    { image_url: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=1200&q=80', title: 'Thề ước' },
    { image_url: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80', title: 'Dịu dàng' },
  ],
  qrSections: [
    { side: 'groom', beneficiary_name: 'Nguyễn Văn Hưng', bank_name: 'MB Bank', account_number: '012345678901', qr_image_url: 'https://placehold.co/320x320?text=QR+Groom' },
    { side: 'bride', beneficiary_name: 'Trần Thị Huyền Trang', bank_name: 'Vietcombank', account_number: '098765432109', qr_image_url: 'https://placehold.co/320x320?text=QR+Bride' },
  ],
  storyTimeline: [
    {
      date: '2022',
      title: 'First Meet',
      description: 'Giữa thế giới rộng lớn, chúng ta tìm thấy nhau. Một cuộc gặp gỡ nhỏ nhưng đủ mở ra một hành trình dài.',
      image_url: 'https://ngocdat.thiepcuoi.art/uploads/1774150575185-z7645401071446_dc1cc115c243baab4a0c60c34d541b85-orig.jpg',
    },
    {
      date: '03.2025',
      title: 'First Date',
      description: '“Cùng nhau” là một từ giản dị, nhưng với chúng mình đó là cách mọi ngày bình thường trở nên đáng nhớ.',
      image_url: 'https://ngocdat.thiepcuoi.art/uploads/1774151364949-z7645476031313_f1ef69bad63bd5a543ed14927d8ec6c5-orig.jpg',
    },
    {
      date: '11.2025',
      title: 'The First Concert',
      description: 'Không cần hoàn hảo, chỉ cần ở bên đúng người. Những khoảnh khắc nhỏ đã dần ghép thành một câu chuyện lớn.',
      image_url: 'https://ngocdat.thiepcuoi.art/uploads/1774151125721-z7645459219021_586486dfacb32f3401f55b503a736a99-orig.jpg',
    },
    {
      date: '01.2026',
      title: 'Engagement Day',
      description: 'Nhân danh tình yêu, chúng mình cùng nhau đi hết quãng đời còn lại với niềm tin và sự trân trọng.',
      image_url: 'https://ngocdat.thiepcuoi.art/uploads/1774151142888-z7645426550231_5cc35f8ec6ea264db50bb1a97d22e2d0-orig.jpg',
    },
  ],
};

function App() {
  const [weddingData, setWeddingData] = useState(fallbackData);
  const [loadingData, setLoadingData] = useState(true);
  const [countdown, setCountdown] = useState(getCountdown());
  const [activeOption, setActiveOption] = useState('Sẽ tham dự');
  const [guestName, setGuestName] = useState('');
  const [message, setMessage] = useState('');
  const rsvpOptions = ['Sẽ tham dự', 'Không thể tham dự', 'Chưa chắc'];
  const [submitted, setSubmitted] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showGiftQr, setShowGiftQr] = useState(false);
  const [showQrSection, setShowQrSection] = useState(false);
  const [isAdminPage, setIsAdminPage] = useState(false);
  const audioRef = useRef(null);
  const messageScrollRef = useRef(null);

  useEffect(() => {
    let isMounted = true;

    async function loadWeddingData() {
      try {
        const response = await fetch('/api/wedding');
        if (!response.ok) {
          throw new Error('Wedding API unavailable');
        }

        const payload = await response.json();
        if (isMounted) {
          setWeddingData(payload);
        }
      } catch (_error) {
        if (isMounted) {
          setWeddingData(fallbackData);
        }
      } finally {
        if (isMounted) {
          setLoadingData(false);
        }
      }
    }

    loadWeddingData();

    // handle direct /admin navigation
    if (window.location.pathname === '/admin') {
      setIsAdminPage(true);
    }
    return () => {
      isMounted = false;
    };
  }, []);

  

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown(getCountdown());
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    if (isPlaying) {
      audio.play().catch(() => setIsPlaying(false));
    } else {
      audio.pause();
    }
  }, [isPlaying]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setLightboxIndex(null);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const nextImage = useMemo(() => {
    if (lightboxIndex === null) {
      return null;
    }
    return weddingData.gallery[lightboxIndex];
  }, [lightboxIndex, weddingData.gallery]);

  const coupleMap = Object.fromEntries(weddingData.couple.map((profile) => [profile.side, profile]));
  const familyMap = Object.fromEntries(weddingData.family.map((familySection) => [familySection.side, familySection]));
  const groomQr = weddingData.qrSections.find((section) => section.side === 'groom');
  const brideQr = weddingData.qrSections.find((section) => section.side === 'bride');
  const groomQrData = groomQr || {};
  const brideQrData = brideQr || {};
  const storyTimeline = Array.isArray(weddingData.storyTimeline) && weddingData.storyTimeline.length ? weddingData.storyTimeline : fallbackData.storyTimeline;
  const weddingTitle = weddingData.wedding.hero_title;
  const weddingSubtitle = weddingData.wedding.hero_subtitle;
  const quoteText = weddingData.wedding.quote_text;
  const quoteLabel = weddingData.wedding.quote_label;
  const welcomeText = weddingData.wedding.welcome_text;
  const musicUrl = weddingData.wedding.music_url;
  const rsvps = Array.isArray(weddingData.rsvps) ? weddingData.rsvps : [];

  function scrollMessagesBy(offset) {
    const el = messageScrollRef.current;
    if (!el) return;
    el.scrollBy({ left: offset, behavior: 'smooth' });
  }

  

  if (isAdminPage) {
    return (
      <AdminPage
        onClose={() => {
          setIsAdminPage(false);
          history.pushState({}, '', '/');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#fff0f6,#fff8fb)] text-text selection:bg-gold selection:text-white">
      <FloatingMusicPlayer
        audioRef={audioRef}
        isPlaying={isPlaying}
        setIsPlaying={setIsPlaying}
        musicUrl={musicUrl}
      />

      <main className="relative overflow-hidden">
        <HeroSection
          subtitle={weddingSubtitle}
          quoteLabel={quoteLabel || 'Lời tựa'}
          quoteText={quoteText}
          groomName={coupleMap.groom?.display_name || 'Mạnh Hưng'}
          brideName={coupleMap.bride?.display_name || 'Huyền Trang'}
        />
        <SectionDivider />

        <section className="mx-auto max-w-6xl px-4 py-12 md:px-5 md:py-16" data-aos="fade-up">
          
          <div className="relative overflow-hidden rounded-[30px] border border-divider bg-white p-5 shadow-[0_22px_60px_rgba(63,44,42,0.08)] md:p-8">
            {quoteText ? (
              <div className="mx-auto mb-6 w-full max-w-3xl text-center" data-aos="fade-up">
                {quoteLabel ? (
                  <p className="mb-5 text-sm font-semibold uppercase tracking-[0.35em] text-gold md:text-[0.9rem]">{quoteLabel}</p>
                ) : null}
                <blockquote className="font-display text-2xl italic leading-tight text-text md:text-[2.4rem]">“{quoteText}”</blockquote>
              </div>
            ) : null}
            <div className="pointer-events-none absolute left-4 top-1/2 hidden -translate-y-1/2 text-gold md:block">
              <OrnamentLine />
            </div>
            <div className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 rotate-180 text-gold md:block">
              <OrnamentLine />
            </div>
            <div className="grid gap-5 md:grid-cols-2 md:gap-8">
              <CoupleCard
                role={coupleMap.groom?.role_label || 'Chú rể'}
                name={coupleMap.groom?.display_name || 'Mạnh Hưng'}
                avatar={coupleMap.groom?.avatar_url}
                description={coupleMap.groom?.description || ''}
                prelude={coupleMap.groom?.couple_prelude || ''}
              />
              <CoupleCard
                role={coupleMap.bride?.role_label || 'Cô dâu'}
                name={coupleMap.bride?.display_name || 'Huyền Trang'}
                avatar={coupleMap.bride?.avatar_url}
                description={coupleMap.bride?.description || ''}
                prelude={coupleMap.bride?.couple_prelude || ''}
              />
            </div>
          </div>
        </section>

        <section id="story" className="bg-[linear-gradient(180deg,#fff0f6,#fff8fb)] py-10 md:py-12" data-aos="fade-up">
          <div className="mx-auto max-w-6xl px-4 md:px-5">
            <div className="mx-auto max-w-3xl text-center">
              <div className="flex items-center justify-center gap-2">
                <SectionIcon className="text-gold/90" />
                <p className="text-sm font-semibold uppercase tracking-[0.35em] text-gold">Love Story Timeline</p>
              </div>
              <h2 className="mt-3 font-display text-[2.2rem] font-bold leading-tight text-text md:text-[2.8rem]">Câu Chuyện Tình Yêu</h2>
              <p className="mt-4 text-sm italic leading-7 text-[#6b5e5a] md:text-[1.1rem]">Moments that shaped our journey together.</p>
            </div>

            <div className="relative mx-auto mt-12 max-w-[920px]">
              <div className="absolute left-4 top-0 h-full w-px bg-[#e5d9d0] md:left-1/2 md:-translate-x-px" aria-hidden="true" />

              <div className="space-y-10 md:space-y-14">
                {storyTimeline.map((item, index) => {
                  const isLeft = index % 2 === 0;
                  return (
                    <div
                      key={`${item.date}-${item.title}`}
                      className="group relative grid grid-cols-1 md:grid-cols-2 md:items-center"
                      data-aos="fade-up"
                      data-aos-delay={String(index * 120)}
                    >
                      <div className={`relative pl-12 md:pl-0 ${isLeft ? 'md:col-start-1 md:justify-self-end md:pr-12' : 'md:col-start-2 md:justify-self-start md:pl-12'}`}>
                        <span
                          className="absolute left-4 top-8 z-10 h-5 w-5 rounded-full border-2 border-gold bg-white shadow-[0_0_0_0_rgba(212,175,119,0.35)] transition duration-300 group-hover:scale-110 group-hover:shadow-[0_0_0_8px_rgba(212,175,119,0.12)] md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2"
                          aria-hidden="true"
                        />

                        <article className={`max-w-[620px] rounded-[20px] border border-[#efe1ce] bg-white p-6 shadow-[0_18px_45px_rgba(63,44,42,0.07)] transition duration-300 hover:-translate-y-1 hover:scale-[1.02] hover:shadow-[0_24px_55px_rgba(63,44,42,0.11)] md:p-7 ${isLeft ? '' : 'md:ml-auto'}`}>
                          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                            <div className="min-w-0 flex-1">
                              <p className="text-[1.35rem] font-semibold leading-tight text-gold md:text-[1.45rem]">{item.date}</p>
                              <h3 className="mt-2 font-display text-[1.35rem] font-semibold leading-tight text-text md:text-[1.45rem]">{item.title}</h3>
                              <p className="mt-3 text-[1rem] leading-[1.65] text-[#4a3f3a] md:text-[1.05rem]">{item.description}</p>
                            </div>

                            {item.image_url ? (
                              <div className="overflow-hidden rounded-[18px] border border-gold/20 bg-[#fffaf5] shadow-[0_12px_28px_rgba(63,44,42,0.08)] sm:w-[360px] sm:flex-none">
                                <img
                                  src={resolveDbImage(item.image_url)}
                                  alt={item.title}
                                  className="w-full h-44 object-cover md:h-56 lg:h-64"
                                />
                              </div>
                            ) : null}
                          </div>
                        </article>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section id="countdown" className="mx-auto max-w-6xl px-4 py-5 md:px-5 md:py-8" data-aos="zoom-in">
          <div className="rounded-[28px] border border-gold/35 bg-white px-4 py-4 shadow-[0_24px_60px_rgba(63,44,42,0.08)] md:px-8 md:py-5">
            <div className="mx-auto max-w-3xl text-center">
              <p className="mb-3 text-sm font-semibold uppercase tracking-[0.35em] text-gold">
                {weddingData.wedding.countdown_label}
              </p>
              <h2 className="font-display text-4xl md:text-5xl">Đếm ngược tới ngày cưới</h2>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
              {[
                ['Ngày', countdown.days],
                ['Giờ', countdown.hours],
                ['Phút', countdown.minutes],
                ['Giây', countdown.seconds],
              ].map(([label, value]) => (
                <CountdownUnit key={label} label={label} value={value} />
              ))}
            </div>
          </div>
        </section>

        

        {/* Family section removed as requested */}

        <section className="mx-auto max-w-6xl px-4 py-5 md:px-5 md:py-8" data-aos="fade-up">
          <div className="mb-8 text-center">
            <div className="flex items-center justify-center gap-2 mb-3">
              <SectionIcon className="text-gold/90" />
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-gold">Sự kiện</p>
            </div>
            <h2 className="font-display text-4xl leading-tight md:text-5xl">Lịch cưới & tiệc mừng</h2>
          </div>
            <div className="grid items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
            {weddingData.events.slice(0, 3).map((event, index) => (
              <EventCard key={`${event.title || 'event'}-${index}`} {...event} index={index} />
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-6 md:px-5 md:py-10" data-aos="fade-up">
          <div className="mb-8 text-center">
            <div className="flex items-center justify-center gap-2 mb-3">
              <SectionIcon className="text-gold/90" />
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-gold">Album of Love</p>
            </div>
            <h2 className="font-display text-4xl md:text-5xl">Những khung hình dịu dàng</h2>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 md:gap-4">
            {weddingData.gallery.map((image, index) => (
                <button
                  key={`${image.image_url || 'img'}-${index}`}
                type="button"
                onClick={() => setLightboxIndex(index)}
                className="group relative aspect-[4/5] overflow-hidden rounded-2xl border border-white/70 bg-white shadow-[0_18px_40px_rgba(63,44,42,0.08)] transition duration-300 hover:-translate-y-1 hover:scale-[1.03]"
                data-aos="zoom-in"
                data-aos-duration="900"
              >
                  <div className="pointer-events-none absolute left-3 top-3 opacity-80">
                    <SectionIcon className="text-gold/80" />
                  </div>
                <img
                  src={resolveDbImage(image.image_url)}
                  alt={image.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.08]"
                />
                <div className="absolute inset-0 bg-black/0 transition duration-500 group-hover:bg-black/30" />
                <div className="absolute inset-x-0 bottom-0 p-3 text-left text-white opacity-0 transition duration-500 group-hover:opacity-100">
                  <p className="text-sm font-medium tracking-[0.16em]">{image.title}</p>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section id="messages" className="bg-[linear-gradient(180deg,#fff0f6,#fff8fb)] py-10 md:py-12" data-aos="fade-up">
          <div className="mx-auto max-w-6xl px-4 md:px-5">
            {/* only show header/list when there are messages */}
            {rsvps.length > 0 && (
              <>
                <div className="mx-auto max-w-[720px] text-center">
                  <div className="flex items-center justify-center gap-2">
                    <SectionIcon className="text-gold/90" />
                    <p className="text-sm font-semibold uppercase tracking-[0.35em] text-gold">Lời Chúc</p>
                  </div>
                  <h2 className="mt-3 font-display text-4xl md:text-5xl">Gửi Một Lời Chúc Nhỏ</h2>
                  <p className="mt-4 text-sm leading-7 text-muted md:text-base">
                    Những lời nhắn thân thương của bạn sẽ được lưu lại như một phần kỷ niệm đẹp trong ngày cưới của chúng mình.
                  </p>
                </div>

                <div className="mx-auto mt-10 max-w-[1100px]">
                  {loadingData ? (
                    <div className="rounded-[18px] border border-dashed border-divider bg-white/70 px-6 py-5 text-center text-sm italic text-muted shadow-[0_12px_30px_rgba(63,44,42,0.05)]">
                      Đang tải lời chúc...
                    </div>
                  ) : (
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => scrollMessagesBy(-420)}
                        className="absolute left-0 top-1/2 z-20 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow-md hover:scale-105 hidden md:block"
                        aria-label="Scroll messages left"
                      >
                        ‹
                      </button>

                      <div ref={messageScrollRef} className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 pr-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                        {rsvps.map((rsvp, index) => {
                          const timeLabel = formatRsvpTime(rsvp.created_at);
                          const initials = getRsvpInitials(rsvp.guest_name);
                          return (
                            <article
                              key={rsvp.id || `${rsvp.guest_name}-${index}`}
                              className="group relative min-w-[240px] snap-start overflow-hidden rounded-[18px] border border-[#efe1ce] bg-white p-4 shadow-[0_12px_30px_rgba(63,44,42,0.06)] transition duration-200 hover:-translate-y-0.5 hover:scale-[1.01] sm:min-w-[280px] md:min-w-[320px] md:p-4"
                              data-aos="fade-up"
                              data-aos-duration="800"
                            >
                              <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-[linear-gradient(90deg,rgba(212,175,119,0.0),rgba(212,175,119,0.7),rgba(212,175,119,0.0))]" />
                              <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-gold/5 blur-2xl" />

                              <div>
                                <div className="flex items-center justify-between">
                                  <div className="min-w-0">
                                    <p className="text-[1.05rem] font-semibold leading-tight text-text md:text-[1.1rem]">
                                      {rsvp.guest_name || 'Khách mời'}
                                    </p>
                                    {timeLabel ? <p className="mt-1 text-xs text-muted">{timeLabel}</p> : null}
                                  </div>
                                </div>

                                <div className="mt-4 rounded-[18px] border border-transparent bg-gradient-to-r from-pink-50 via-amber-50 to-white px-4 py-4 text-[#3f2c2a]">
                                  {rsvp.message ? (
                                    <p className="text-[1rem] leading-[1.7] md:text-[1.03rem] break-words">
                                      {rsvp.message}
                                    </p>
                                  ) : (
                                    <p className="text-[1rem] italic text-muted">Không có nội dung lời chúc.</p>
                                  )}
                                </div>
                              </div>
                            </article>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() => scrollMessagesBy(420)}
                        className="absolute right-0 top-1/2 z-20 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow-md hover:scale-105 hidden md:block"
                        aria-label="Scroll messages right"
                      >
                        ›
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
            
            <div className="mx-auto mt-10 max-w-[700px] rounded-[24px] border border-divider bg-white p-6 shadow-[0_18px_45px_rgba(63,44,42,0.06)] md:p-7">
              <div className="text-center">
                <p className="text-sm font-semibold uppercase tracking-[0.3em] text-gold">Để lại lời chúc của bạn</p>
                <h3 className="mt-2 font-display text-3xl text-text md:text-[2.4rem]">Gửi lời chúc</h3>
              </div>

              <form
                className="mt-6 grid gap-4"
                onSubmit={async (event) => {
                  event.preventDefault();
                  try {
                    const resp = await fetch('/api/rsvps', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        wedding_id: weddingData.wedding?.id || 1,
                        guest_name: guestName.trim(),
                        option: 'Lời chúc',
                        message: message.trim(),
                      }),
                    });
                    if (!resp.ok) throw new Error('Failed to send RSVP');

                    const refreshed = await fetch('/api/wedding');
                    if (refreshed.ok) {
                      const payload = await refreshed.json();
                      setWeddingData(payload);
                    }

                    setSubmitted(true);
                    setMessage('');
                    setGuestName('');
                  } catch (_err) {
                    setSubmitted(true);
                  }
                }}
              >
                <label className="block space-y-2">
                  <span className="text-sm font-medium text-text">Tên của bạn</span>
                  <input
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Nhập tên của bạn"
                    className="w-full rounded-2xl border border-divider bg-[#fffaf5] px-4 py-3.5 text-base text-text outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/15"
                  />
                </label>

                <label className="block space-y-2">
                  <span className="text-sm font-medium text-text">Lời chúc của bạn</span>
                  <textarea
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    placeholder="Viết lời chúc tại đây..."
                    rows={5}
                    className="w-full rounded-2xl border border-divider bg-[#fffaf5] px-4 py-3.5 text-base text-text outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/15"
                  />
                </label>

                <div className="flex justify-center pt-2">
                  <button
                    type="submit"
                    className="rounded-full bg-gold px-8 py-3.5 text-sm font-semibold tracking-[0.16em] text-white transition duration-300 hover:scale-[1.03] hover:brightness-105"
                  >
                    Gửi lời chúc
                  </button>
                </div>

                {submitted ? (
                  <div className="rounded-2xl border border-gold/20 bg-gold/10 px-4 py-3 text-center text-sm font-medium text-text">
                    Cảm ơn lời chúc của bạn!
                  </div>
                ) : null}
              </form>
            </div>
          </div>
        </section>

        <footer className="mx-auto max-w-6xl px-4 pb-16 pt-4 md:px-5 md:pb-20">
          <div className="rounded-[30px] border border-divider bg-[linear-gradient(180deg,#ffffff,#fffaf5)] p-6 text-center shadow-[0_16px_40px_rgba(63,44,42,0.06)] md:p-8">
            <div className="mx-auto mb-2 flex items-center justify-center opacity-80">
              <Sparkles className="w-8 h-8 text-gold/60" />
            </div>
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-gold">
              Thank you
            </p>
            <p className="mt-3 font-display text-3xl md:text-4xl">Rất hân hạnh được đón tiếp</p>
            <p className="mt-3 text-sm leading-7 text-muted md:text-base">
              Mạnh Hưng & Huyền Trang xin trân trọng cảm ơn sự hiện diện và những lời chúc tốt đẹp của bạn.
            </p>
            {/* social links removed */}
            {/* admin button removed per request */}
            {/* Gift QR and Bank cards removed per request */}
            
          </div>
        </footer>

        {nextImage ? (
          <Lightbox image={nextImage} onClose={() => setLightboxIndex(null)} />
        ) : null}
        <section id="gift-qr" className="relative mx-auto max-w-[1720px] px-4 py-2 md:px-8 md:py-4" data-aos="fade-up">
          <div className="pointer-events-none absolute left-0 top-2 h-56 w-56 rounded-full bg-[#f5ede7]/70 blur-3xl" />
          <div className="rounded-[30px] border border-[#eadfd6] bg-white/95 p-6 text-center shadow-[0_10px_32px_rgba(63,44,42,0.04)] md:p-10">
            {/* Always-visible eyebrow/title above the toggle button */}
            <div className="flex items-center justify-center gap-3">
              <PetalOrnament className="text-gold/80" />
              <p className="text-[clamp(0.95rem,1.1vw,1.15rem)] font-semibold uppercase tracking-[0.2em] text-[#ccb79f]">HÒM MỪNG CƯỚI</p>
              <PetalOrnament className="text-gold/80 rotate-180" />
            </div>
            <div className="flex items-center justify-center mt-2">
              <button
                type="button"
                onClick={() => setShowQrSection((s) => !s)}
                className="rounded-full border border-[#decab9] bg-[#f6f0ea]/80 px-10 py-3 text-[clamp(0.95rem,1.1vw,1.35rem)] font-semibold tracking-[0.08em] text-[#7a6054] transition hover:brightness-95"
              >
                {showQrSection ? 'ẨN MÃ QR' : 'HIỆN MÃ QR'}
              </button>
            </div>

            {showQrSection ? (
              <div className="mt-4">
                <p className="mx-auto mt-2 max-w-[1180px] text-center text-[clamp(1.4rem,2.0vw,2.6rem)] leading-[1.36] text-[#6f6661]">
                  Tình yêu thương và lời chúc phúc của mọi người là hành trang quý giá cho chặng đường sắp tới của chúng mình.
                </p>

                <div className="relative mt-6 rounded-[46px] border border-[#eadfd6] bg-white p-4 shadow-[0_8px_20px_rgba(63,44,42,0.03)] md:p-8">
                  <div className="pointer-events-none absolute -top-4 left-6 opacity-80">
                    <Sparkles className="w-8 h-8 text-gold/70" />
                  </div>
                  <div className="pointer-events-none absolute -top-6 right-8 opacity-60">
                    <PetalOrnament className="text-gold/50" />
                  </div>
                  <div className="grid gap-8 md:grid-cols-2 md:gap-10">
                    {/* Left: Nhà Trai (info | QR) */}
                    <div className="flex items-center justify-between gap-6">
                      <div className="text-left self-center max-w-[60%]">
                        <p className="text-[clamp(0.95rem,1.2vw,1.55rem)] uppercase tracking-[0.3em] text-[#bf9f8f]">NHÀ TRAI</p>
                        <h4 className="mt-4 font-display text-[clamp(1.6rem,2.6vw,3rem)] leading-[1.05] text-[#5a4a47]">{groomQrData.beneficiary_name || coupleMap.groom?.display_name}</h4>
                        <p className="mt-2 text-[clamp(1rem,1.5vw,1.4rem)] uppercase text-[#8c7870]">{groomQrData.bank_name || ''}</p>
                        <p className="mt-1 text-[clamp(1rem,1.5vw,1.4rem)] text-[#8c7870]">STK {groomQrData.account_number || ''}</p>
                      </div>
                      <div className="flex items-center justify-center flex-shrink-0">
                        <div className="rounded-[34px] border border-[#eadfd6] bg-[#f7f2ee] p-3 md:p-4">
                          <div className="relative rounded-[18px] bg-white p-3">
                            <div className="pointer-events-none absolute -top-1 -right-1 opacity-80">
                              <Sparkles className="w-5 h-5 text-gold/60" />
                            </div>
                            {groomQrData.qr_image_url ? (
                              <img
                                src={resolveDbImage(groomQrData.qr_image_url)}
                                alt="QR nhà trai"
                                loading="lazy"
                                className="w-[clamp(140px,18vw,210px)] h-[clamp(140px,18vw,210px)] rounded-[12px] object-contain"
                              />
                            ) : (
                              <div className="flex h-[clamp(140px,18vw,210px)] w-[clamp(140px,18vw,210px)] items-center justify-center text-sm text-muted">
                                QR nhà trai
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Right: Nhà Gái (QR | info) */}
                    <div className="flex items-center justify-between gap-6">
                      <div className="flex items-center justify-center flex-shrink-0">
                        <div className="rounded-[34px] border border-[#eadfd6] bg-[#f7f2ee] p-3 md:p-4">
                          <div className="relative rounded-[18px] bg-white p-3">
                            <div className="pointer-events-none absolute -top-1 -right-1 opacity-80">
                              <Sparkles className="w-5 h-5 text-gold/60" />
                            </div>
                            {brideQrData.qr_image_url ? (
                              <img
                                src={resolveDbImage(brideQrData.qr_image_url)}
                                alt="QR nhà gái"
                                loading="lazy"
                                className="w-[clamp(140px,18vw,210px)] h-[clamp(140px,18vw,210px)] rounded-[12px] object-contain"
                              />
                            ) : (
                              <div className="flex h-[clamp(140px,18vw,210px)] w-[clamp(140px,18vw,210px)] items-center justify-center text-sm text-muted">
                                QR nhà gái
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="text-right self-center max-w-[60%]">
                        <p className="text-[clamp(0.95rem,1.2vw,1.55rem)] uppercase tracking-[0.3em] text-[#bf9f8f]">NHÀ GÁI</p>
                        <h4 className="mt-4 font-display text-[clamp(1.6rem,2.6vw,3rem)] leading-[1.05] text-[#5a4a47]">{brideQrData.beneficiary_name || coupleMap.bride?.display_name}</h4>
                        <p className="mt-2 text-[clamp(1rem,1.5vw,1.4rem)] uppercase text-[#8c7870]">{brideQrData.bank_name || ''}</p>
                        <p className="mt-1 text-[clamp(1rem,1.5vw,1.4rem)] text-[#8c7870]">STK {brideQrData.account_number || ''}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </section>
      </main>
    </div>
  );
}

function HeroSection({ subtitle, quoteLabel, quoteText, groomName, brideName }) {
  return (
        <section className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0">
        <img
          src="https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1600&q=80"
          alt="Couple portrait"
          className="h-full w-full object-cover opacity-40 blur-[1px]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(248,244,237,0.72),rgba(248,244,237,0.92)_50%,rgba(248,244,237,1))]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.85),transparent_42%)]" />
      </div>

        <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col items-center justify-center px-4 py-14 text-center md:px-5">
        <div className="mb-4 flex items-center justify-center gap-2" data-aos="fade-up" data-aos-duration="700">
          <SectionIcon className="text-gold/90" />
          <p className="text-sm font-semibold uppercase tracking-[0.4em] text-gold">Thư mời tiệc cưới</p>
        </div>

        {/* quote moved to Couple section */}

        <div className="mx-auto mb-8 w-full max-w-2xl overflow-hidden rounded-[28px] border border-white/70 bg-white/55 shadow-[0_24px_60px_rgba(63,44,42,0.08)] backdrop-blur-sm" data-aos="zoom-in" data-aos-duration="1000">
          <img
            src="https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1600&q=80"
            alt="Cặp đôi trong ngày cưới"
            className="h-[42vh] w-full object-cover md:h-[50vh]"
          />
        </div>

        <h1
          className="max-w-4xl font-display text-[clamp(2.4rem,7vw,5rem)] font-bold leading-[1.05] tracking-[-0.02em] text-text text-center"
          data-aos="fade-up"
          data-aos-duration="900"
          data-aos-delay="100"
        >
          <span className="block md:inline">{groomName}</span>
          <span className="hidden md:inline mx-4 text-gold">&amp;</span>
          <span className="block md:inline">{brideName}</span>
        </h1>

        {/* hero subtitle removed */}

        <p
          className="mt-5 text-base tracking-[0.12em] text-muted md:text-lg"
          data-aos="fade-up"
          data-aos-duration="900"
          data-aos-delay="300"
        >
          28 • 03 • 2026
        </p>

        <p
          className="mt-4 max-w-xl text-sm leading-7 text-muted md:text-base"
          data-aos="fade-up"
          data-aos-duration="900"
          data-aos-delay="400"
        >
          Chúng mình trân trọng kính mời gia đình và bạn bè đến chung vui trong ngày trọng đại.
        </p>

        <div className="mt-10 flex items-center justify-center" data-aos="fade-up" data-aos-duration="900" data-aos-delay="500">
          <a
            href="#"
            onClick={(event) => {
              event.preventDefault();
              document.getElementById('countdown')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="rounded-full bg-gold px-8 py-4 text-sm font-semibold tracking-[0.18em] text-white shadow-gold transition duration-300 hover:scale-[1.05] hover:bg-goldDark"
          >
            Bắt đầu hành trình
          </a>
        </div>

        <div className="mt-10 animate-floatSoft text-gold" data-aos="fade-up" data-aos-duration="1000" data-aos-delay="600">
          <ScrollCue />
        </div>
      </div>
    </section>
  );
}

function SectionDivider() {
  return (
    <div className="mx-auto flex max-w-6xl items-center justify-center px-4 py-2 md:px-5 md:py-4">
      <div className="h-px w-20 bg-divider" />
      <div className="mx-3 text-gold">
        <DecorativeFlower />
      </div>
      <div className="h-px w-20 bg-divider" />
    </div>
  );
}

function FamilyCard({ title, subtitle, lines }) {
  return (
    <article className="rounded-[24px] border border-divider bg-white p-6 text-center shadow-[0_20px_50px_rgba(63,44,42,0.06)] transition duration-300 hover:-translate-y-1 hover:scale-[1.01]">
      <p className="text-sm font-semibold uppercase tracking-[0.35em] text-gold">{title}</p>
      <h3 className="mt-3 font-display text-3xl md:text-[2.15rem]">{subtitle}</h3>
      <div className="mx-auto my-5 h-px w-20 bg-divider" />
      <div className="space-y-3 text-base leading-7 text-muted md:text-lg">
        {lines.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
    </article>
  );
}

function CoupleCard({ role, name, avatar, description }) {
  return (
    <article className="rounded-[26px] border border-divider bg-[linear-gradient(180deg,#fff,#fffaf5)] p-5 text-center shadow-[0_20px_50px_rgba(63,44,42,0.06)] transition duration-300 hover:-translate-y-1 hover:scale-[1.01] md:p-6">
      <div className="mx-auto mb-4 w-full max-w-[320px] overflow-hidden rounded-[28px] border border-gold/30 bg-white shadow-[0_14px_30px_rgba(212,175,119,0.16)] aspect-[3/4]">
        <img src={resolveDbImage(avatar)} alt={name} className="h-full w-full object-cover" />
      </div>
      <div className="flex items-center justify-center gap-2">
        <SectionIcon className="text-gold/90" />
        <p className="text-sm font-semibold uppercase tracking-[0.35em] text-gold">{role}</p>
      </div>
      <h3 className="mt-3 font-display text-4xl text-text md:text-[2.8rem]">{name}</h3>
      <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted md:text-base">{description}</p>
    </article>
  );
}

function EventCard(props) {
  const title = props.title || props.event_title || 'Sự kiện';
  const date = props.date || props.event_date || '';
  const time = props.time || props.event_time || '';
  const location = props.location || props.location_name || '';
  const icon = props.icon || props.icon_key || 'venue';
  const map = props.mapUrl || props.map_url || props.map || '';
  const idx = Number(props.index || 0);
  const accentColors = ['border-pink-200', 'border-amber-200', 'border-emerald-200'];
  const accent = accentColors[idx % accentColors.length];
  const isPrimary = Number(props.sort_order || 0) === 2 || /thành hôn/i.test(title);
  const imageSrcRaw = props.image_url || props.image || (Array.isArray(fallbackData.gallery) && fallbackData.gallery[idx]?.image_url) || 'https://placehold.co/600x360?text=Event';
  const imageSrc = imageSrcRaw ? resolveDbImage(imageSrcRaw) : imageSrcRaw;

  return (
    <article className={`flex h-full flex-col rounded-[24px] border border-divider ${accent} border-l-4 bg-white p-5 shadow-[0_20px_50px_rgba(63,44,42,0.06)] transition duration-300 hover:-translate-y-1 hover:scale-[1.02] md:p-6`} data-aos="zoom-in" data-aos-duration="900">
      <div className="flex flex-row items-stretch gap-6 h-full">
        <div className="flex-1">
              <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <SectionIcon className="text-gold/90" />
                <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-gold">{isPrimary ? 'MAIN EVENT' : 'WEDDING EVENT'}</p>
              </div>
              <h3 className="mt-2 font-display text-2xl leading-tight text-text md:text-[2.15rem]">{title}</h3>
            </div>
            <EventIcon type={icon} />
          </div>

          <div className="mt-4 grid gap-3 text-sm leading-6 text-muted md:text-base">
            <div className="rounded-2xl bg-[#fffaf5] px-4 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold">Thời gian</p>
              <p className="mt-1 font-medium text-text">{date || 'Chưa cập nhật'}{time ? ` · ${time}` : ''}</p>
            </div>

            <div className="rounded-2xl bg-[#fffaf5] px-4 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold">Địa điểm</p>
              {map ? (
                <a href={map} target="_blank" rel="noreferrer" className="mt-1 block leading-7 text-text underline decoration-gold/30 hover:decoration-gold">
                  {location || map}
                </a>
              ) : (
                <p className="mt-1 leading-7 text-text">{location || 'Chưa cập nhật địa điểm'}</p>
              )}
            </div>
          </div>

          {/* map link moved into Địa điểm block; removed footer map row per request */}
        </div>

        <div className="flex-none w-36 sm:w-40 md:w-44 lg:w-56 h-full">
          {props.image_url || props.image ? (
            <div className="overflow-hidden rounded-[12px] bg-[#fffaf5] shadow-[0_8px_26px_rgba(63,44,42,0.06)] h-full w-full">
              <img src={imageSrc} alt={title} className="w-full h-full object-cover" />
            </div>
          ) : (
            <div className="flex h-full items-center justify-center rounded-[12px] border border-[#efe1ce] bg-white/60 text-center text-sm font-medium text-muted">
              <span className="text-[#3f2c2a]">Ảnh</span>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

function CountdownUnit({ label, value }) {
  const [animate, setAnimate] = useState(false);
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    if (value !== displayValue) {
      setAnimate(true);
      setDisplayValue(value);
      const timeout = window.setTimeout(() => setAnimate(false), 700);
      return () => window.clearTimeout(timeout);
    }
    return undefined;
  }, [value, displayValue]);

  return (
    <div className="rounded-[22px] border border-gold/35 bg-white px-3 py-5 text-center shadow-[0_16px_35px_rgba(63,44,42,0.06)] md:px-4 md:py-7">
      <div className={`font-display text-4xl leading-none text-gold md:text-5xl ${animate ? 'animate-flipPop' : ''}`}>
        {String(displayValue).padStart(2, '0')}
      </div>
      <p className="mt-3 text-xs font-semibold uppercase tracking-[0.28em] text-muted md:text-sm">{label}</p>
    </div>
  );
}

function BankInfoCard({ qr }) {
  if (!qr) {
    return null;
  }

  return (
    <article className="rounded-[24px] border border-divider bg-cream p-5 text-center shadow-[0_16px_40px_rgba(63,44,42,0.06)]">
      <p className="text-sm font-semibold uppercase tracking-[0.3em] text-gold">{qr.side === 'groom' ? 'Nhà Trai' : 'Nhà Gái'}</p>
      <p className="mt-3 font-display text-2xl text-text">{qr.beneficiary_name}</p>
      <p className="mt-2 text-sm text-muted">{qr.bank_name}</p>
      <p className="mt-1 text-sm text-muted">STK: {qr.account_number}</p>
    </article>
  );
}

function GiftQrCard({ qr }) {
  if (!qr) {
    return null;
  }

  return (
    <article className="rounded-[26px] border border-gold/25 bg-cream p-4 text-center shadow-[0_16px_40px_rgba(63,44,42,0.06)]">
      <p className="text-sm font-semibold uppercase tracking-[0.3em] text-gold">{qr.side === 'groom' ? 'Nhà Trai' : 'Nhà Gái'}</p>
      <div className="mx-auto mt-4 w-fit rounded-2xl bg-white p-3">
        <img src={resolveDbImage(qr.qr_image_url)} alt={`${qr.beneficiary_name} QR`} className="h-40 w-40 rounded-xl object-cover" />
      </div>
      <p className="mt-3 font-display text-xl text-text">{qr.beneficiary_name}</p>
      <p className="mt-2 text-sm text-muted">{qr.bank_name}</p>
      <p className="text-sm text-muted">STK: {qr.account_number}</p>
    </article>
  );
}

function Lightbox({ image, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 py-8 backdrop-blur-sm" role="dialog" aria-modal="true">
      <button type="button" className="absolute inset-0 cursor-default" onClick={onClose} aria-label="Close lightbox" />
      <div className="relative z-10 w-full max-w-4xl overflow-hidden rounded-[28px] border border-white/20 bg-white shadow-[0_30px_100px_rgba(0,0,0,0.35)]">
        <img src={resolveDbImage(image?.image_url || image?.src || image)} alt={image?.title || ''} className="max-h-[82vh] w-full object-cover" />
        <div className="flex items-center justify-between gap-4 px-5 py-4">
          <p className="font-display text-2xl text-text">{image.title}</p>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-divider px-4 py-2 text-sm font-medium text-text transition hover:border-gold hover:text-gold"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}

function FloatingMusicPlayer({ audioRef, isPlaying, setIsPlaying }) {
  return (
    <>
      <audio
        ref={audioRef}
        loop
        preload="none"
        src="https://cdn.pixabay.com/download/audio/2022/03/10/audio_2d71b0c2c5.mp3?filename=romantic-piano-ambient-113842.mp3"
        onEnded={() => setIsPlaying(false)}
      />
      <button
        type="button"
        onClick={() => setIsPlaying((state) => !state)}
        className="fixed bottom-5 right-5 z-40 flex h-16 w-16 items-center justify-center rounded-full border border-gold/50 bg-white/90 text-gold shadow-[0_16px_45px_rgba(212,175,119,0.28)] backdrop-blur-md transition duration-300 hover:scale-[1.05]"
        aria-label="Toggle music"
      >
        <div className={`${isPlaying ? 'animate-rotateSlow' : ''}`}>
          <VinylIcon />
        </div>
      </button>
    </>
  );
}

function DecorativeFlower({ className = '' }) {
  return (
    <svg className={`h-6 w-6 ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 4.5c1.7 0 2.5 2 2.5 3.2 0 1.2-.8 2.2-2.5 3.3-1.7-1.1-2.5-2.1-2.5-3.3 0-1.2.8-3.2 2.5-3.2Z" stroke="currentColor" strokeWidth="1.4" />
      <path d="M12 20c-1.7 0-2.5-2-2.5-3.2 0-1.2.8-2.2 2.5-3.3 1.7 1.1 2.5 2.1 2.5 3.3 0 1.2-.8 3.2-2.5 3.2Z" stroke="currentColor" strokeWidth="1.4" />
      <path d="M4.5 12c0-1.7 2-2.5 3.2-2.5 1.2 0 2.2.8 3.3 2.5-1.1 1.7-2.1 2.5-3.3 2.5-1.2 0-3.2-.8-3.2-2.5Z" stroke="currentColor" strokeWidth="1.4" />
      <path d="M20 12c0 1.7-2 2.5-3.2 2.5-1.2 0-2.2-.8-3.3-2.5 1.1-1.7 2.1-2.5 3.3-2.5 1.2 0 3.2.8 3.2 2.5Z" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="12" cy="12" r="2.2" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function PetalOrnament({ className = '' }) {
  return (
    <svg className={`h-8 w-8 ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 2c2.2 0 4 1.8 4 4s-1.8 4-4 4-4-1.8-4-4 1.8-4 4-4Z" stroke="currentColor" strokeWidth="0.9" />
      <path d="M4.5 12c0-2.2 1.8-4 4-4s4 1.8 4 4-1.8 4-4 4-4-1.8-4-4Z" stroke="currentColor" strokeWidth="0.9" />
      <path d="M19.5 12c0 2.2-1.8 4-4 4s-4-1.8-4-4 1.8-4 4-4 4 1.8 4 4Z" stroke="currentColor" strokeWidth="0.9" />
    </svg>
  );
}

function Sparkles({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 2.5l1.2 2.8L16 6l-2.8 1.2L12 10l-1.2-2.8L8 6l2.8-1.2L12 2.5z" fill="currentColor" opacity="0.95" />
      <path d="M4 14l0.6 1.4L6 16l-1.4 0.6L4 18l-0.6-1.4L2 16l1.4-0.6L4 14z" fill="currentColor" opacity="0.85" />
      <circle cx="19" cy="6" r="1" fill="currentColor" opacity="0.9" />
    </svg>
  );
}

function SectionIcon({ className = '' }) {
  return (
    <div className={`inline-flex items-center justify-center ${className}`} aria-hidden>
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="5" stroke="currentColor" strokeWidth="0.9" />
        <path d="M12 3v3" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" />
        <path d="M12 18v3" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" />
      </svg>
    </div>
  );
}

function OrnamentLine() {
  return (
    <svg viewBox="0 0 120 24" className="h-6 w-28" fill="none" aria-hidden="true">
      <path d="M2 12h35" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M83 12h35" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M54 12c0-4 3-7 6-7s6 3 6 7-3 7-6 7-6-3-6-7Z" stroke="currentColor" strokeWidth="1.2" />
      <path d="M47 12h26" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="60" cy="12" r="2.2" fill="currentColor" />
    </svg>
  );
}

function ScrollCue() {
  return (
    <svg viewBox="0 0 80 80" className="h-12 w-12" fill="none" aria-hidden="true">
      <circle cx="40" cy="40" r="34" stroke="currentColor" strokeWidth="1.2" opacity="0.5" />
      <path d="M40 25v22" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M31 40l9 9 9-9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function EventIcon({ type }) {
  const common = 'h-14 w-14 rounded-full border border-gold/30 bg-[linear-gradient(180deg,#fff,#fffaf5)] p-3 text-gold';

  if (type === 'clock') {
    return (
      <svg className={common} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.4" />
        <path d="M12 8v4l3 2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (type === 'venue') {
    return (
      <svg className={common} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M5 10.5 12 6l7 4.5v6.5H5v-6.5Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M9 17v-4a3 3 0 0 1 6 0v4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }

  if (type === 'music') {
    return (
      <svg className={common} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M9 17V7l10-2v10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="7" cy="17" r="2" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="17" cy="15" r="2" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    );
  }

  return (
    <svg className={common} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 19s-7-4.2-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.8-7 9-7 9Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
      <path d="M12 20s-7-4.6-7-10a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 5.4-7 10-7 10Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

function DefaultUserIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
      <path d="M20 21a8 8 0 1 0-16 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="12" cy="9" r="3.5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function getRsvpInitials(name) {
  const clean = (name || '').trim();
  if (!clean) return '♡';
  return clean.charAt(0).toUpperCase();
}

function formatRsvpTime(value) {
  if (!value) return '';

  const created = new Date(value);
  if (Number.isNaN(created.getTime())) {
    return value;
  }

  const diffMs = Date.now() - created.getTime();
  const diffMinutes = Math.floor(diffMs / 60000);
  if (diffMinutes < 1) return 'Vừa xong';
  if (diffMinutes < 60) return `${diffMinutes} phút trước`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours} giờ trước`;

  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(created);
}

function VinylIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="8.2" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="12" cy="12" r="2.3" stroke="currentColor" strokeWidth="1.4" />
      <path d="M15.5 9.5a5 5 0 0 1 0 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function GiftQr() {
  return (
    <svg viewBox="0 0 180 180" className="h-40 w-40 text-text" fill="none" aria-hidden="true">
      <rect x="14" y="14" width="152" height="152" rx="18" stroke="currentColor" strokeWidth="2" />
      <rect x="30" y="30" width="34" height="34" rx="4" stroke="currentColor" strokeWidth="4" />
      <rect x="116" y="30" width="34" height="34" rx="4" stroke="currentColor" strokeWidth="4" />
      <rect x="30" y="116" width="34" height="34" rx="4" stroke="currentColor" strokeWidth="4" />
      <rect x="76" y="30" width="8" height="8" fill="currentColor" />
      <rect x="90" y="30" width="8" height="8" fill="currentColor" />
      <rect x="76" y="44" width="8" height="8" fill="currentColor" />
      <rect x="90" y="44" width="8" height="8" fill="currentColor" />
      <rect x="104" y="44" width="8" height="8" fill="currentColor" />
      <rect x="76" y="72" width="8" height="8" fill="currentColor" />
      <rect x="90" y="72" width="8" height="8" fill="currentColor" />
      <rect x="104" y="72" width="8" height="8" fill="currentColor" />
      <rect x="118" y="72" width="8" height="8" fill="currentColor" />
      <rect x="76" y="86" width="8" height="8" fill="currentColor" />
      <rect x="90" y="86" width="8" height="8" fill="currentColor" />
      <rect x="118" y="86" width="8" height="8" fill="currentColor" />
      <rect x="76" y="100" width="8" height="8" fill="currentColor" />
      <rect x="104" y="100" width="8" height="8" fill="currentColor" />
      <rect x="118" y="100" width="8" height="8" fill="currentColor" />
      <rect x="76" y="114" width="8" height="8" fill="currentColor" />
      <rect x="90" y="114" width="8" height="8" fill="currentColor" />
      <rect x="104" y="114" width="8" height="8" fill="currentColor" />
      <rect x="118" y="114" width="8" height="8" fill="currentColor" />
      <rect x="76" y="128" width="8" height="8" fill="currentColor" />
      <rect x="90" y="128" width="8" height="8" fill="currentColor" />
      <rect x="104" y="128" width="8" height="8" fill="currentColor" />
      <rect x="118" y="128" width="8" height="8" fill="currentColor" />
    </svg>
  );
}

function getCountdown() {
  const difference = weddingDate.getTime() - Date.now();
  const totalSeconds = Math.max(0, Math.floor(difference / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    days,
    hours,
    minutes,
    seconds,
  };
}

function splitNotes(notes) {
  if (!notes) {
    return [];
  }

  return notes
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

export default App;

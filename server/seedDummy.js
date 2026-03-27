const payload = {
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
      sort_order: 1,
      description: 'Lễ dâng gia tiên và vu quy tại nhà gái. Kính mời đầy đủ gia đình và quan khách.'
    },
    {
      title: 'Lễ Thành Hôn',
      event_date: 'Thứ Bảy, 28/03/2026',
      event_time: '11:00 - 12:30',
      location_name: 'Trung tâm tiệc cưới Emerald, TP.HCM',
      map_url: 'https://www.google.com/maps/search/?api=1&query=Trung+tam+tiec+cuoi+Emerald+TPHCM',
      icon_key: 'clock',
      sort_order: 2,
      description: 'Nghi thức thành hôn chính thức tại hội trường.'
    },
    {
      title: 'Tiệc Cưới',
      event_date: 'Thứ Bảy, 28/03/2026',
      event_time: '18:00 - 21:30',
      location_name: 'Sảnh Jasmine, Riverside Palace',
      map_url: 'https://www.google.com/maps/search/?api=1&query=Riverside+Palace+TPHCM',
      icon_key: 'venue',
      sort_order: 3,
      description: 'Tiệc chiêu đãi quan khách với thực đơn đãi tiệc.'
    },
    {
      title: 'Tiệc Nhà Trai',
      event_date: 'Chủ Nhật, 29/03/2026',
      event_time: '10:30 - 13:00',
      location_name: 'Tư gia nhà trai, Q. 12, TP.HCM',
      map_url: 'https://www.google.com/maps/search/?api=1&query=Tu+gia+nha+trai+Quan+12+TPHCM',
      icon_key: 'music',
      sort_order: 4,
      description: 'Tiệc mừng tại nhà trai, dành cho họ hàng thân thiết.'
    },
  ],
  gallery: [
    { image_url: 'https://images.unsplash.com/photo-1523438097201-512ae7d59f1b?auto=format&fit=crop&w=900&q=80', title: 'Khoảnh khắc đầu tiên' },
    { image_url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80', title: 'Ánh nhìn dịu dàng' },
    { image_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=900&q=80', title: 'Nụ cười bên nhau' },
    { image_url: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=900&q=80', title: 'Bình yên' },
    { image_url: 'https://images.unsplash.com/photo-1529634806980-85c3dd6d34ac?auto=format&fit=crop&w=900&q=80', title: 'Nhẹ nhàng' },
    { image_url: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=900&q=80', title: 'Thề ước' },
    { image_url: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=900&q=80', title: 'Dịu dàng' },
    { image_url: 'https://images.unsplash.com/photo-1502136969935-8e75f6a7a6e0?auto=format&fit=crop&w=900&q=80', title: 'Yêu thương' },
    { image_url: 'https://images.unsplash.com/photo-1498654896293-37aacf113fd9?auto=format&fit=crop&w=900&q=80', title: 'Bên nhau mãi' },
  ],
  qrSections: [
    { side: 'groom', beneficiary_name: 'Nguyễn Văn Hưng', bank_name: 'MB Bank', account_number: '012345678901', qr_image_url: 'https://placehold.co/320x320?text=QR+Groom' },
    { side: 'bride', beneficiary_name: 'Trần Thị Huyền Trang', bank_name: 'Vietcombank', account_number: '098765432109', qr_image_url: 'https://placehold.co/320x320?text=QR+Bride' },
  ],
};

async function seed() {
  try {
    const res = await fetch('http://localhost:3001/api/wedding', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    await res.text();
    console.log('seeded wedding payload');

    // seed 5 rsvps
    const rsvps = [
      { wedding_id: 1, guest_name: 'Lan', option: 'Sẽ tham dự', message: 'Chúc hai bạn trăm năm hạnh phúc!' },
      { wedding_id: 1, guest_name: 'Minh', option: 'Sẽ tham dự', message: 'Chúc mừng nhé! Mong hai bạn hạnh phúc.' },
      { wedding_id: 1, guest_name: 'Hằng', option: 'Chưa chắc', message: 'Có thể đến muộn.' },
      { wedding_id: 1, guest_name: 'Trang', option: 'Không thể tham dự', message: 'Xin lỗi mình bận công việc.' },
      { wedding_id: 1, guest_name: 'An', option: 'Sẽ tham dự', message: 'Chúc hai bạn mãi yêu thương!' },
    ];

    for (const r of rsvps) {
      await fetch('http://localhost:3001/api/rsvps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(r),
      });
    }
    console.log('seeded rsvps');
  } catch (err) {
    console.error('seed failed', err);
    process.exit(1);
  }
}

seed();

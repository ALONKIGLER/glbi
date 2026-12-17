import React, {useState, useEffect, useRef} from 'react';
import {createRoot} from 'react-dom/client';
import './style.css';

const services = [
 {name:'הדרך אל הקסם',sub:'שדרות וקשתות כניסה',text:'קבלת פנים מרשימה עם שדרות מעוצבות וקשתות כניסה שמושכות את העין, כבר מהרגע הראשון.',symbol:'✧'},
 {name:'הלב של החגיגה',sub:'אוהל חינה מרוקאי',text:'אוהל חינה יוקרתי, מעוצב בקפידה. חלל חם, עשיר וחגיגי שמכניס את המסורת אל תוך האירוע.',symbol:'♧'},
 {name:'כניסה של מלך ומלכה',sub:'אפריונים לחתן ולכלה',text:'הכניסה החגיגית שלכם באפריונים — רגע מלא נוכחות, ברוח המלכותית של מרוקו.',symbol:'♛'},
 {name:'יוקרה בכל פינה',sub:'ויטרינות מעוצבות',text:'ויטרינות מעוצבות שמשלימות את האווירה ומעניקות לחלל מראה עשיר ומוקפד.',symbol:'❖'},
 {name:'המסורת, בסטייל שלכם',sub:'תפאורה וסטים',text:'מגוון סטים ותפאורות, מעיצובים קלאסיים ועד קווים מודרניים, בהתאמה לאופי האירוע ולחלל.',symbol:'✥'},
 {name:'ללבוש את החגיגה',sub:'תלבושות מסורתיות',text:'מבחר עשיר של תלבושות מסורתיות לאורחים ובגדים מושקעים ומוקפדים לחתן.',symbol:'✺'}
];
const eventPhotos = [
 {file:'13.38.06',alt:'במת חינה מוזהבת עם כורסה מלכותית ורקע מנצנץ',caption:'זהב, מסורת ונוכחות'},
 {file:'13.38.07',alt:'אוהל חינה בבדים לבנים וזהובים, פנסים ושולחנות מתוקים',caption:'אוהל מלא חום וצבע'},
 {file:'13.38.05',alt:'במה מרוקאית בזהב ולבן לצד תלבושות מסורתיות',caption:'הבמה של הרגע שלכם'},
 {file:'13.38.04 (1)',alt:'קשת כניסה לבנה עם עיטורי זהב ותצוגת ממתקים',caption:'כבר מהכניסה, מתחיל הקסם'},
 {file:'13.38.08',alt:'מערכת ישיבה מלכותית על במה מעוטרת בזהב',caption:'הפרטים שעושים את ההבדל'},
 {file:'13.38.04',alt:'תצוגת כלים מרוקאיים זהובים לצד בדים ושולחן מעוצב',caption:'מסורת בכל פינה'}
];
const eventVideos: string[] = ["WhatsApp Video 2026-12-16 at 13.38.30.mp4", "WhatsApp Video 2026-12-16 at 13.39.03.mp4", "WhatsApp Video 2026-12-16 at 13.39.40.mp4"];
declare const __GALLERY_IMAGES__: string[];

const gallerySections = [
  { id: 'white-gold', title: 'White Gold' },
  { id: 'gold', title: 'Gold' },
  { id: 'white-style', title: 'White Style' },
  { id: 'other', title: 'שאר התמונות' },
];

const imageUrl = (path: string) => '/images/events/' + path.split('/').map(encodeURIComponent).join('/');
const originalName = (file: string) => {
  if (file === '13.38.06') return 'WhatsApp Image 2026-12-17 at 09.45.57.jpeg';
  return 'WhatsApp Image 2026-12-16 at ' + file + '.jpeg';
};
const photoUrl = (file: string) => {
  const name = originalName(file);
  return imageUrl(__GALLERY_IMAGES__.find(path => path.split('/').pop() === name) ?? name);
};

const photoSections = gallerySections.map(section => ({
  ...section,
  photos: __GALLERY_IMAGES__.filter(path => path.startsWith(section.id + '/') ||
    (section.id === 'other' && !path.includes('/'))).map((path, index) => {
    const photo = eventPhotos.find(entry => originalName(entry.file) === path.split('/').pop());
    return {
      path,
      label: photo?.alt ?? section.title + ' — תמונה ' + (index + 1),
      caption: photo?.caption,
      cropped: photo?.file === '13.38.06',
    };
  }),
})).filter(section => section.photos.length > 0);

const allGalleryPhotos = photoSections.flatMap(section => section.photos);

function EventPhotoGallery() {
  const dialog = useRef<HTMLDialogElement>(null);
  const swipeStart = useRef<{ id: number; x: number; y: number } | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const preview = activeIndex === null ? null : allGalleryPhotos[activeIndex];
  const photoCount = allGalleryPhotos.length;

  function movePhoto(step: number) {
    setActiveIndex(index => index === null ? null : (index + step + photoCount) % photoCount);
  }

  return <>
    {photoSections.map(section => (
      <section className="photo-category" key={section.id} aria-labelledby={'gallery-' + section.id}>
        <h3 id={'gallery-' + section.id} dir="auto">{section.title}</h3>
        <div className="gallery-grid">
          {section.photos.map(photo => (
            <figure key={photo.path} className={photo.cropped ? 'cropped-photo' : undefined}>
              <button type="button" className="photo-trigger" aria-haspopup="dialog"
                aria-label={'הגדלת תמונה: ' + photo.label} onClick={() => {
                  setActiveIndex(allGalleryPhotos.indexOf(photo));
                  dialog.current?.showModal();
                }}>
                <img src={imageUrl(photo.path)} alt={photo.label} loading="lazy" width="800" height="650" />
              </button>
              {photo.caption && <figcaption>{photo.caption}</figcaption>}
            </figure>
          ))}
        </div>
      </section>
    ))}
    <dialog ref={dialog} className="photo-preview" aria-label="תמונה מוגדלת"
      onClose={() => {
        swipeStart.current = null;
        setActiveIndex(null);
      }}
      onClick={event => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      onKeyDown={event => {
        if (photoCount < 2 || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
        event.preventDefault();
        movePhoto(event.key === 'ArrowLeft' ? 1 : -1);
      }}>
      <div className="photo-preview-content">
        <button type="button" className="photo-preview-close" aria-label="סגירת תמונה"
          autoFocus onClick={() => dialog.current?.close()}>×</button>
        {preview && <img src={imageUrl(preview.path)} alt={preview.label} draggable={false}
          onPointerDown={event => {
            if (!event.isPrimary || event.button !== 0 || photoCount < 2) return;
            swipeStart.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerUp={event => {
            const start = swipeStart.current;
            if (!start || start.id !== event.pointerId) return;
            swipeStart.current = null;
            const x = event.clientX - start.x;
            const y = event.clientY - start.y;
            // Gallery order follows the direction of reading in Hebrew.
            if (Math.abs(x) >= 42 && Math.abs(x) > Math.abs(y) * 1.4) movePhoto(x > 0 ? 1 : -1);
          }}
          onPointerCancel={() => { swipeStart.current = null; }} />}
        {preview && photoCount > 1 && <>
          <button type="button" className="photo-preview-arrow photo-preview-previous"
            aria-label="התמונה הקודמת" onClick={() => movePhoto(-1)}><span aria-hidden="true">❯</span></button>
          <button type="button" className="photo-preview-arrow photo-preview-next"
            aria-label="התמונה הבאה" onClick={() => movePhoto(1)}><span aria-hidden="true">❮</span></button>
        </>}
        {activeIndex !== null && <span className="photo-preview-count" role="status">
          {activeIndex + 1} מתוך {photoCount}
        </span>}
      </div>
    </dialog>
  </>;
}

function App(){const [menu,setMenu]=useState(false);const [selected,setSelected]=useState(0);const [name,setName]=useState('');const [date,setDate]=useState('');const [detail,setDetail]=useState('');
useEffect(()=>{
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 if(motion.matches || !('IntersectionObserver' in window)) return;
 const animations:Animation[]=[];
 const observer=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
   if(!entry.isIntersecting) return;
   const element=entry.target as HTMLElement;
   const index=Number(element.dataset.motionOrder||0);
   animations.push(element.animate([
    {opacity:0,transform:'translateY(22px)'},
    {opacity:1,transform:'translateY(0)'}
   ],{duration:800,delay:index*75,easing:'cubic-bezier(.22,1,.36,1)'}));
   observer.unobserve(element);
  });
 },{threshold:0.08});
 document.querySelectorAll<HTMLElement>('.hero-copy > *, .hero-art, .about > div, .section-heading, .service, .gallery-grid figure, .video-grid figure, .detail-art, .detail-copy, .contact > div, .contact form').forEach(element=>{
  if(element.parentElement?.matches('.hero-copy, .service-grid, .gallery-grid, .video-grid')) element.dataset.motionOrder=String(Array.from(element.parentElement.children).indexOf(element)%3);
  observer.observe(element);
 });
 const stop=()=>{if(motion.matches){observer.disconnect();animations.forEach(animation=>animation.cancel())}};
 motion.addEventListener('change',stop);
 return ()=>{observer.disconnect();animations.forEach(animation=>animation.cancel());motion.removeEventListener('change',stop)};
},[]);
function openWhatsApp(){const text=`שלום איתי, נשמח לשמוע על הפקת חינה עם הג׳לביה.\nשם: ${name}\nתאריך: ${date||'טרם נקבע'}\nמה חשוב לנו: ${detail||'אירוע חינה מרוקאי באווירה יוקרתית'}`;window.open(`https://wa.me/972538888398?text=${encodeURIComponent(text)}`,'_blank','noopener,noreferrer')}

return <><a className="skip" href="#main">דילוג לתוכן</a><header><a className="brand" href="#" aria-label="הג׳לביה — דף הבית"><img className="brand-logo" src="/images/logo/logo.jpeg" alt="לוגו הג׳לביה" width="72" height="72"/><span>הג׳לביה<small>הפקות חינה מרוקאיות</small></span></a><nav aria-label="ניווט ראשי" className={menu?'open':''}><a onClick={()=>setMenu(false)} href="#about">הסיפור שלנו</a><a onClick={()=>setMenu(false)} href="#experience">החוויה</a><a onClick={()=>setMenu(false)} href="#gallery">מהאירועים שלנו</a><a onClick={()=>setMenu(false)} href="#details">הפרטים הקטנים</a></nav><a className="header-cta" href="#contact">בואו נדמיין את החינה שלכם</a><button className="menu-button" aria-label={menu?'סגירת תפריט':'פתיחת תפריט'} aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?'סגירה':'תפריט ☰'}</button></header>
<main id="main"><section className="hero-section"><div className="hero-copy"><span className="eyebrow">מסורת מרוקאית. נוכחות בלתי נשכחת.</span><h1>יש רגעים<br/>שראויים ללבוש <em>מלכות.</em></h1><p>הג׳לביה — הפקות אירועי חינה מרוקאיים יוקרתיים.<br/>הקסם של המסורת, בסטנדרט עיצוב מוקפד.<br/>מהכניסה הראשונה ועד שהחינה נכנסת לאולם.</p><a className="button gold" href="#experience">גלו את חוויית הג׳לביה</a><div className="hero-note"><span>✦</span> מסורת. עיצוב. חגיגה.</div></div><div className="hero-art"><div className="hero-photo-frame"><img className="hero-photo" src={photoUrl(eventPhotos[0].file)} alt={eventPhotos[0].alt} width="860" height="865" fetchPriority="high"/></div><div className="art-caption"><span>רוח מרוקאית</span><i/><span>פרשנות אישית</span></div></div><a className="scroll" href="#about">עוד קצת מהקסם <span>⌄</span></a></section>
<div className="ribbon" aria-hidden="true">אהבה לפרטים <b>✧</b> עושר של מסורת <b>✧</b> אלגנטיות מרוקאית <b>✧</b> חינה עם נוכחות <b>✧</b> אהבה לפרטים</div>
<section id="about" className="about section-wrap"><div><span className="eyebrow">נעים להכיר, הג׳לביה</span><h2>שורשים של מסורת.<br/><em>חגיגה שהיא אתם.</em></h2></div><div className="about-text"><p>יש משהו בחינה מרוקאית שאי אפשר להסביר. החום, הצבע, ההתרגשות. התחושה שברגע אחד, כל האהובים שלכם הופכים לחלק מאותו סיפור.</p><p>בהג׳לביה אנחנו מתמחים בהפקת אירועי חינה יוקרתיים שמכבדים את המסורת ומרימים את האווירה לרמה אחרת. תפאורה עשירה, עיצוב מדויק ותפעול חלק — כדי שאתם תוכלו פשוט להיות ברגע.</p><span className="signature">המסורת שלנו. הסיפור שלכם.</span></div></section>
<section id="experience" className="experience section-wrap"><div className="section-heading"><div><span className="eyebrow">מהכניסה ועד החינה</span><h2>כל מה שהופך ערב<br/><em>לחגיגה מרוקאית.</em></h2></div><p>שישה עולמות של עיצוב ואווירה.<br/>סיפור אחד שמחבר ביניהם — שלכם.</p></div><div className="service-grid">{services.map((s,i)=><button key={s.sub} onClick={()=>setSelected(i)} className={`service ${selected===i?'active':''}`} aria-pressed={selected===i}><span className="service-symbol" aria-hidden="true">{s.symbol}</span><span className="service-sub">{s.sub}</span><h3>{s.name}</h3><span className="service-text">{s.text}</span><span className="service-bottom">{selected===i?'במרכז החוויה שלכם':'לגלות את הפרטים'} <span aria-hidden="true">✧</span></span></button>)}</div><div className="selected-note" aria-live="polite"><span>במרכז החוויה</span><strong>{services[selected].sub}</strong><p>{services[selected].text}</p></div></section>
<section id="gallery" className="gallery section-wrap"><div className="section-heading"><div><span className="eyebrow">רגעים מהאירועים שלנו</span><h2>ככה נראית<br/><em>החגיגה של הג׳לביה.</em></h2></div><p>העיצוב, האווירה והפרטים מקרוב.<br/>לחצו על תמונה לצפייה בגודל מלא.</p></div><EventPhotoGallery/><div className="video-heading"><span className="eyebrow">החגיגה בתנועה</span><h3>קצת מהאווירה, בווידאו.</h3><p>בחרו סרטון ולחצו לניגון.</p></div><div className="video-grid">{eventVideos.map((file,index)=><figure key={file}><video controls playsInline preload="metadata" aria-label={`סרטון מהאירועים של הג׳לביה ${index+1}`} onPlay={event=>{document.querySelectorAll('video').forEach(video=>{if(video!==event.currentTarget) video.pause()})}}><source src={`/videos/${encodeURIComponent(file)}#t=0.1`} type="video/mp4"/>הדפדפן אינו תומך בניגון וידאו. <a href={`/videos/${encodeURIComponent(file)}`}>פתיחת הסרטון</a></video><figcaption>מהאירועים של הג׳לביה <span>וידאו</span></figcaption></figure>)}</div></section>
<section id="details" className="details"><div className="detail-art"><img className="detail-photo" src={photoUrl(eventPhotos[1].file)} alt={eventPhotos[1].alt} width="1536" height="2048" loading="lazy"/></div><div className="detail-copy"><span className="eyebrow">היופי נמצא בחיבור</span><h2>עשיר במסורת.<br/><em>מדויק עד הפרט האחרון.</em></h2><p>קשת שמקבלת את פני האורחים. בד שמוסיף עומק. תלבושת שנותנת לרגע משמעות. אצלנו, כל פרט הוא חלק מהתמונה השלמה.</p><div className="detail-lines"><div><span>האווירה</span><p>חמה, חגיגית ומלאת נוכחות</p></div><div><span>השפה העיצובית</span><p>בין עושר קלאסי לאלגנטיות מודרנית</p></div><div><span>המחשבה מאחורי הכול</span><p>להתאים את החלל לסיפור שלכם</p></div></div></div></section>
<section id="contact" className="contact section-wrap"><div><span className="eyebrow">כאן מתחיל הסיפור שלכם</span><h2>נדמיין יחד<br/><em>את הרגע שלכם?</em></h2><p>ספרו קצת על החינה שאתם חולמים עליה.</p><img className="contact-logo" src="/images/logo/logo.jpeg" alt="הג׳לביה — הפקות אירועי חינה" width="240" height="240" loading="lazy"/><div className="contact-info"><p>איתי · הג׳לביה הפקות אירועי חינה</p><a href="tel:0538888398" dir="ltr">053-888-8398</a><p>כתובת המשרד: שחף 6, קריית עקרון / בילו</p><a className="contact-whatsapp" href="https://wa.me/972538888398" target="_blank" rel="noopener noreferrer">לשיחה עם איתי בוואטסאפ</a></div></div><form onSubmit={e=>{e.preventDefault();openWhatsApp()}}><label htmlFor="name">איך קוראים לכם?</label><input id="name" autoComplete="name" required maxLength={100} value={name} onChange={e=>setName(e.target.value)} placeholder="השם שלכם"/><label htmlFor="date">מתי חוגגים? <span>(אם כבר בחרתם תאריך)</span></label><input id="date" type="date" value={date} onChange={e=>setDate(e.target.value)}/><label htmlFor="detail">מה אתם מדמיינים?</label><textarea id="detail" rows={3} maxLength={2000} value={detail} onChange={e=>setDetail(e.target.value)} placeholder="האווירה, העיצוב וכל מה שחשוב לכם…"/><button className="button gold" type="submit">פתיחת הפנייה בוואטסאפ</button><p className="form-status" role="status">ההודעה תיפתח בוואטסאפ לאיתי. השליחה תתבצע רק לאחר אישור שלכם בוואטסאפ.</p></form></section>
</main><footer><a className="brand" href="#"><img className="brand-logo" src="/images/logo/logo.jpeg" alt="לוגו הג׳לביה" width="72" height="72"/><span>הג׳לביה<small>הפקות חינה מרוקאיות</small></span></a><p>המסורת המרוקאית הקסומה. יוקרה, עיצוב וסטייל.</p><a href="#main">בחזרה למעלה ⌃</a></footer></>}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);

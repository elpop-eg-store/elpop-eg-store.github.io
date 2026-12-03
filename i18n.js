/* ELPOP i18n: AR/EN switch with DOM text-node translation. Default AR; EN via header toggle, persisted. */
(function(){
var DICT={"قف في الإطار وخلي كتفك وجسمك يبقوا واضحين": "Stand in the frame and keep your shoulders and body visible",
"جرب صورة AI بدل الكاميرا": "Try the AI photo instead of the camera",
"التحميل خد وقت طويل - اتأكد من النت وجرب تاني": "Loading took too long - check your connection and try again",
"جربها عليك": "Try it on",
"كاميرا لايف": "Live camera",
"صورة واقعية AI": "Photorealistic AI photo",
"صورة واقعية بالذكاء الاصطناعي": "Photorealistic AI try-on",
"اختار صورتك أو صوّر نفسك": "Choose your photo or take one",
"موافق إن صورتي تتبعت مرة واحدة لخدمة ذكاء اصطناعي خارجية مجانية (Hugging Face) عشان القطعة تتركب عليها. الصورة بتتستخدم للتركيب بس.": "I agree my photo is sent once to a free external AI service (Hugging Face) so the item can be composited onto it. The photo is used only for the try-on.",
"اعمل التركيب الواقعي": "Generate realistic try-on",
"افتح الصورة بحجمها الكامل": "Open full-size image",
"الخدمة المجانية مش قادرة دلوقتي": "The free service is busy right now",
"جرب تاني بعد شوية، أو استخدم وضع الكاميرا الليف.": "Try again in a bit, or use the live camera mode.",

"جربها": "Try on",
"جربها بالكاميرا": "Try it on camera",
"غرفة القياس": "Fitting room",
"معاينة تقريبية بالكاميرا": "Approximate camera preview",
"بنجهز الكاميرا...": "Getting the camera ready...",
"بنجهز التتبع...": "Getting tracking ready...",
"قف قدام الكاميرا وخلي جسمك يبان": "Stand in front of the camera so your body is visible",
"الكاميرا مش متاحة - اسمح بالوصول من إعدادات المتصفح": "Camera unavailable - allow access in your browser settings",
"حصلت مشكلة في تحميل التجربة - جرب تاني": "Something went wrong loading the preview - try again",
"أسوان": "Aswan",
"أسيوط": "Asyut",
"الإسكندرية": "Alexandria",
"الإسماعيلية": "Ismailia",
"البحر الأحمر": "Red Sea",
"البحيرة": "Beheira",
"الجيزة": "Giza",
"الدقهلية": "Dakahlia",
"السويس": "Suez",
"الشرقية": "Sharqia",
"الغربية": "Gharbia",
"الفيوم": "Faiyum",
"القاهرة": "Cairo",
"القليوبية": "Qalyubia",
"المنوفية": "Monufia",
"المنيا": "Minya",
"الوادي الجديد": "New Valley",
"بني سويف": "Beni Suef",
"بورسعيد": "Port Said",
"جنوب سيناء": "South Sinai",
"دمياط": "Damietta",
"سوهاج": "Sohag",
"شمال سيناء": "North Sinai",
"قنا": "Qena",
"كفر الشيخ": "Kafr El Sheikh",
"مطروح": "Matrouh",
"الأقصر": "Luxor",
". ابعتلنا التفاصيل على واتساب ونأكد الطلب.": ". Send us the details on WhatsApp and we'll confirm the order.",
". عدّل السلة وحاول تاني.": ". Edit the cart and try again.",
"0 ج.م": "0 EGP",
"ج.م": "EGP",
"01 / مجموعة": "Collection 01",
"02 / مجموعة": "Collection 02",
"03 / مجموعة": "Collection 03",
"بنستخدم اسمك وإيميلك من جوجل لتجهيز الطلب بس. مبنشاركهمش مع حد. تقدر تخرج في أي وقت من صفحة «المزيد».": "We only use your name and email from Google to prepare your order. We never share them. You can sign out anytime from the More page.",
"تسجيل الخروج": "Sign out",
"سجّل بجوجل": "Sign in with Google",
"كمّل كزائر": "Continue as guest",
"معاينة: زرار جوجل بيظهر هنا بعد ما نضيف الـ Client ID. دلوقتي مفيش تسجيل حقيقي.": "Preview: the Google button appears here once we add the Client ID. No real sign-in yet.",
"مفيش منتجات مطابقة. جرب كلمة تانية أو غيّر التصنيف.": "No matching products. Try another word or change the category.",
"ELPOP | البوب": "ELPOP",
"ELPOP | البوب — اكتشف أسلوبك": "ELPOP — Own your style",
"ELPOP مش مجرد متجر ملابس. دي مساحة تكتشف فيها ستايلك وتلبس اللي شبهك. Own your look. Own your moment.": "ELPOP is more than a clothing store. It's a space to discover your style and wear what feels like you. Own your look. Own your moment.",
"ELPOP — ملابس ستريت وير في مصر. اطلب على واتساب، الدفع عند الاستلام أو فودافون كاش أو إنستاباي.": "ELPOP — streetwear in Egypt. Order on WhatsApp, pay cash on delivery, Vodafone Cash, or InstaPay.",
"© 2026 ELPOP. جميع الحقوق محفوظة.": "© 2026 ELPOP. All rights reserved.",
"أضف القطعة للسلة، كمّل بياناتك وعنوانك، وبنأكد معاك على واتساب.": "Add the item to your cart, fill in your details and address, and we'll confirm with you on WhatsApp.",
"أطفال": "Kids",
"أطلب إزاي؟": "How do I order?",
"أهلاً بيك في ELPOP": "Welcome to ELPOP",
"أوفرسايز (واسعة)": "Oversize (wide fit)",
"إتمام الطلب": "Checkout",
"إتمام الطلب ←": "Checkout →",
"إغلاق": "Close",
"إلى": "to",
"إنستاباي": "InstaPay",
"ابعت الطلب على واتساب ←": "Send the order on WhatsApp →",
"ابعتلنا على واتساب وهنساعدك تختار.": "Message us on WhatsApp and we'll help you choose.",
"اختار المحافظة": "Choose your governorate",
"اختار عالمك": "Choose your world",
"اختيارات ELPOP": "ELPOP picks",
"اختيارات الموسم": "Season picks",
"اختيارات بذوق مختلف": "Picks with a different taste",
"استبدال واسترجاع سهل": "Easy exchange & returns",
"استكشف التصنيفات": "Explore categories",
"اسحب يمين وشمال": "Drag left and right",
"اسم الشارع، رقم العمارة، الدور، علامة مميزة": "Street name, building number, floor, landmark",
"اضغط على أي قطعة": "Tap any item",
"افتح المتجر من أيقونة على الشاشة الرئيسية، زي أي تطبيق، وبسرعة أكبر.": "Open the store from a home-screen icon, like any app, and faster.",
"اكتشف المجموعة": "Explore the collection",
"الأسئلة الشائعة": "FAQ",
"الأسعار والتوفر بنأكدهم معاك على واتساب قبل الشحن، والطلب بيتأكد بعد تواصلنا معاك.": "We confirm prices and availability with you on WhatsApp before shipping, and your order is confirmed after we contact you.",
"الإجمالي": "Total",
"الإجمالي:": "Total:",
"الإصدار الجديد": "New drop",
"الاستبدال والاسترجاع": "Exchange & returns",
"الاسم": "Name",
"الاسم بالكامل": "Full name",
"الاسم:": "Name:",
"البس": "Wear",
"التنقل": "Navigation",
"التوصيل": "Delivery",
"التوصيل بياخد قد إيه وبكام؟": "How long does delivery take and how much is it?",
"التوصيل بيتحدد على واتساب حسب المحافظة، والسعر النهائي بنأكده قبل الشحن.": "Delivery is set on WhatsApp by governorate, and we confirm the final price before shipping.",
"الحالة": "Status",
"الخامة والوزن:": "Fabric & weight:",
"الدفع": "Payment",
"الدفع عند الاستلام": "Cash on delivery",
"الدفع عند الاستلام، فودافون كاش، أو إنستاباي.": "Cash on delivery, Vodafone Cash, or InstaPay.",
"الرئيسية": "Home",
"الرابط ده هيتضاف قريباً.": "This link is coming soon.",
"السعر من": "Price from",
"السعر: الأعلى أولاً": "Price: high to low",
"السعر: الأقل أولاً": "Price: low to high",
"السلة": "Cart",
"السلة فاضية": "Your cart is empty",
"السلة فاضية — اختار حاجة تعجبك.": "Your cart is empty — pick something you like.",
"الشحن والتوصيل": "Shipping & delivery",
"الشروط والأحكام": "Terms & conditions",
"الطول (سم)": "Length (cm)",
"العرض (سم)": "Width (cm)",
"العناية بالقطعة:": "Care:",
"العنوان بالتفصيل": "Full address",
"العنوان:": "Address:",
"الفيديو بيتنقل للقطعة اللي اخترتها. اضغط على الفيديو للتشغيل والإيقاف، واسحب الشريط للتقديم. الفيديو ده عرض تجريبي متعمل من صور الكتالوج التجريبي، مش تصوير حقيقي.": "The video follows the item you pick. Tap the video to play and pause, and drag the bar to seek. This video is a demo made from the demo catalog photos, not real footage.",
"القائمة": "Menu",
"القصة:": "The story:",
"القياسات بالسنتيمتر هتتضاف بعد قياس القطع الفعلية. لو محتاج مقاسك دلوقتي اسأل على واتساب.": "Measurements in cm will be added after we measure the actual pieces. If you need your size now, ask on WhatsApp.",
"الكل": "All",
"اللون": "Color",
"المتجر": "Shop",
"المجموعات": "Collections",
"المحافظة": "Governorate",
"المحافظة:": "Governorate:",
"المدينة / المنطقة": "City / area",
"المدينة/المنطقة": "City / area",
"المزيد": "More",
"المفضلة": "Favorites",
"المقاس": "Size",
"المقر: القاهرة، مصر": "Based in Cairo, Egypt",
"الموبايل:": "Mobile:",
"الوضع الفاتح / الداكن": "Light / dark mode",
"باستخدامك للمتجر بتوافق على الشروط دي، وممكن نحدّثها مع الوقت.": "By using the store you agree to these terms, which we may update over time.",
"بتعرض المفضلة بس": "Showing favorites only",
"بنؤمن إن الأناقة في التفاصيل، وإن تجربة التسوق لازم تكون بنفس جودة المنتج.": "We believe elegance is in the details, and that the shopping experience should match the quality of the product.",
"بناطيل": "Pants",
"بنبعتلك الرقم على واتساب بعد تأكيد الطلب": "We'll send you the number on WhatsApp after the order is confirmed",
"بنبعتلك بيانات التحويل على واتساب": "We'll send you the transfer details on WhatsApp",
"بنطلون": "Pants",
"بنوصّل لمحافظات مصر. مدة وتكلفة التوصيل بتتحدد حسب محافظتك وبنأكدها معاك على واتساب قبل ما تأكد الطلب.": "We deliver to all of Egypt's governorates. Delivery time and cost depend on your governorate, and we confirm them with you on WhatsApp before you confirm the order.",
"بياناتك وعنوان التوصيل": "Your details & delivery address",
"بيتحدد حسب المحافظة وبنأكده معاك على واتساب قبل الشحن.": "Set by governorate and confirmed with you on WhatsApp before shipping.",
"تأكيد الطلب على واتساب ←": "Confirm the order on WhatsApp →",
"تابعنا": "Follow us",
"تثبيت التطبيق": "Install the app",
"تجربة تسوق سهلة": "Easy shopping experience",
"تجربة مختلفة من أول نقرة": "A different experience from the first tap",
"ترتيب مميز": "Featured",
"تسوق": "Shop",
"تسوق الآن": "Shop now",
"تسوق المجموعة ←": "Shop the collection →",
"تصفح واضح، تفاصيل منتجات منظمة، وسلة مشتريات بسيطة.": "Clear browsing, organized product details, and a simple cart.",
"تفاصيل المنتج": "Product details",
"تفاصيل بسيطة. حضور مختلف. اكتشف أحدث القطع اللي هتخلي إطلالتك تتكلم عنك.": "Simple details. Different presence. Discover the latest pieces that will make your look speak for you.",
"تم تسجيل طلبك": "Your order is in",
"تمام": "OK",
"تمام، فهمت": "Got it",
"تمت الإضافة:": "Added:",
"تواصل معنا": "Contact us",
"توصيل لجميع المحافظات": "Delivery to all governorates",
"تيشيرت": "T-shirt",
"تيشيرتات": "T-shirts",
"ثبّت ELPOP على موبايلك": "Install ELPOP on your phone",
"جاري تسجيل الطلب...": "Placing your order...",
"جاكيت": "Jacket",
"جاكيتات": "Jackets",
"جديد": "New",
"حريمي": "Women",
"حسب المنتج": "Depends on the product",
"خامات مختارة بعناية": "Carefully selected fabrics",
"خلي كل لوك": "Make every look",
"خليك جزء من عالم بيحتفل بالاختلاف والثقة في الأسلوب.": "Be part of a world that celebrates difference and confidence in style.",
"دفع آمن عند الاستلام": "Secure payment on delivery",
"دليل المقاسات": "Size guide",
"دليل المقاسات (S / M / L / XL)": "Size guide (S / M / L / XL)",
"دور على القطعة اللي في بالك...": "Search for the piece on your mind...",
"رجالي": "Men",
"رجعت لكل المنتجات": "Back to all products",
"رجوع": "Back",
"رجوع للصورة": "Back to photo",
"رقم الطلب": "Order number",
"رقم الموبايل (واتساب)": "Mobile number (WhatsApp)",
"رقم موبايل صحيح (01XXXXXXXXX)": "Valid mobile number (01XXXXXXXXX)",
"ستايل المدينة": "City style",
"ستريت وير": "Streetwear",
"سجّل بحساب جوجل عشان نعرفك ونجهّز طلباتك أسرع. التسجيل مجاني ومش بياخد غير اسمك وإيميلك.": "Sign in with Google so we know you and can prepare your orders faster. It's free and only takes your name and email.",
"سلة المشتريات": "Shopping cart",
"سياسة الخصوصية": "Privacy policy",
"شباب بستايل الشارع": "Street-style youth",
"شروط ومدة الاستبدال بنوضحها لك قبل تأكيد الطلب.": "We explain the exchange terms and window before you confirm the order.",
"شوف التفاصيل": "See details",
"شوف القطع بالحركة": "See the pieces in motion",
"صور وفيديوهات المنتجات وعرض الـ360 حالياً توضيحية لحد ما صور المنتجات الحقيقية تتضاف.": "Product photos, videos, and the 360 view are illustrative until real product photos are added.",
"طرق الدفع إيه؟": "What are the payment methods?",
"طريقة الدفع": "Payment method",
"طريقة الدفع:": "Payment method:",
"طلب جديد من ELPOP — رقم": "New order from ELPOP — number",
"عرض 360° من كل الزوايا (تجريبي)": "360° view from every angle (demo)",
"عرض الجمعة السوداء - خصم حتى 25%": "Black Friday offer - up to 25% off",
"عرض الـ360 مش متاح للقطعة دي لسه.": "The 360 view isn't available for this piece yet.",
"عرض الكل ←": "View all →",
"عرض تجريبي من صور المنتجات": "Demo made from product photos",
"عرض تجريبي: صور من 4 زوايا لقطعة مشابهة وزواياها المعكوسة، مش صور منتج ELPOP الحقيقي.": "Demo: photos from 4 angles of a similar piece and their mirrors, not the real ELPOP product.",
"عرض تجريبي: مفيش صور 360 حقيقية للقطعة دي لسه، ده تمثيل لقطعة مشابهة. هنستبدله بصور القطعة الحقيقية.": "Demo: no real 360 photos for this piece yet; this simulates a similar one. We'll replace it with the real piece's photos.",
"عن ELPOP": "About ELPOP",
"فودافون كاش": "Vodafone Cash",
"في سفاري": "In Safari",
"فيديو": "Video",
"فيديو تفاعلي": "Interactive video",
"فيديو ستايل شارع من Pexels (RDNE Stock project) • مش منتجات ELPOP": "Street-style video from Pexels (RDNE Stock project) • not ELPOP products",
"فيديو من Pexels (مش منتجات ELPOP) •": "Video from Pexels (not ELPOP products) •",
"قريباً": "Soon",
"قطع مميزة تستاهل تكون جزء من إطلالتك.": "Standout pieces that deserve a place in your look.",
"كتالوج تجريبي — الأسعار والتوفر بنأكدهم معاك على واتساب قبل الشحن": "Demo catalog — we confirm prices and availability with you on WhatsApp before shipping",
"كل رجالي": "All men",
"كل حريمي": "All women",
"كل ستريت وير": "All streetwear",
"كل التصنيفات": "All categories",
"كل المنتجات": "All products",
"لاقي ستايلك": "Find your style",
"له معنى.": "count.",
"لو القطعة وصلتك فيها عيب أو مقاسها مش مناسب، كلمنا على واتساب في أسرع وقت وهنرتب معاك الحل.": "If your piece arrives with a defect or the wrong size, message us on WhatsApp as soon as possible and we'll sort it out with you.",
"لوحة التحكم": "Dashboard",
"لوك ستريت": "Street look",
"لوك كاجوال": "Casual look",
"ليه ELPOP": "Why ELPOP",
"مثال: المهندسين": "e.g. Mohandessin",
"مجموعات متجددة بتوازن بين الموضة والراحة والعملية.": "Ever-changing collections balancing fashion, comfort, and practicality.",
"مجموعات مصممة لكل لحظة ولكل شخصية.": "Collections designed for every moment and every personality.",
"محتاجين:": "We need:",
"مختارات ELPOP": "ELPOP selection",
"مرحبًا ELPOP 👋": "Hi ELPOP 👋",
"مرحبًا ELPOP 👋 عايز أستفسر عن منتجاتكم.": "Hi ELPOP 👋 I'd like to ask about your products.",
"مساعدة": "Help",
"مسجل في النظام": "Registered",
"مسجل — هيتأكد على واتساب": "Registered — to be confirmed on WhatsApp",
"مش دلوقتي": "Not now",
"مش عارف مقاسي؟": "Don't know your size?",
"مش مجرد لبس... دي طريقتك في التعبير عن نفسك. قطع مختارة بتجمع بين الجرأة والراحة والتفاصيل المختلفة.": "Not just clothes... it's your way of expressing yourself. Picked pieces combining boldness, comfort, and distinct details.",
"مفيش دفع أونلاين على الموقع. بنأكد الطلب والتفاصيل معاك على واتساب الأول.": "No online payment on the site. We confirm the order and details with you on WhatsApp first.",
"مفيش منتجات أطفال لسه. هنضيفها لما تتجهز.": "No kids' products yet. We'll add them when they're ready.",
"مقاس، لون، وقت مناسب للتوصيل...": "Size, color, preferred delivery time...",
"ملابس حريمي": "Women's clothing",
"ملابس رجالي": "Men's clothing",
"ملاحظات (اختياري)": "Notes (optional)",
"ملاحظات:": "Notes:",
"من قائمة المتصفح (⋮) اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».": "From the browser menu (⋮) choose \"Install app\" or \"Add to Home Screen\".",
"منتج": "products",
"منتج من تشكيلة ELPOP. السعر النهائي والتوفر بنأكدهم على واتساب قبل الشحن.": "A piece from the ELPOP collection. We confirm the final price and availability on WhatsApp before shipping.",
"موسم جديد · طاقة جديدة": "New season · new energy",
"موضة بالحركة": "Fashion in motion",
"نفدت الكمية": "Sold out",
"نفدت الكمية حاليًا": "Currently sold out",
"هتتضاف بعد تأكيدها": "Added after confirmation",
"هتتضاف مع بيانات الخامة": "Added with the fabric info",
"هنتواصل معاك قبل الشحن لتأكيد بياناتك وعنوانك والقطعة والمقاس.": "We'll contact you before shipping to confirm your details, address, piece, and size.",
"هودي": "Hoodie",
"هوديز": "Hoodies",
"هويتك.": "your identity.",
"واتساب": "WhatsApp",
"وصل حديثاً": "Just arrived",
"١. اضغط زر المشاركة": "1. Tap the share button",
"٢. اختار «إضافة إلى الشاشة الرئيسية»": "2. Choose \"Add to Home Screen\"",
"٣. اضغط «إضافة»": "3. Tap \"Add\"",
"أضف للسلة": "Add to cart",
"إضافة سريعة": "Quick add",
"اسأل عنه على واتساب": "Ask about it on WhatsApp",
"نظرة سريعة": "Quick view",
"حذف": "Remove",
"داخل كزائر.": "Browsing as guest.",
"الصوت": "Sound"
};
for(var __k in {"ELPOP — إيصال طلب": "ELPOP — order receipt", "اطبع الإيصال": "Print receipt", "الإيميل": "Email", "الشبكة مش متاحة دلوقتي. جرب تاني.": "Network unavailable right now. Try again.", "تتبع": "Track", "تتبع طلب برقمه": "Track an order by number", "تتبع طلبك": "Track your order", "تسجيل الدخول": "Sign in", "حالة الطلب": "Order status", "حساب جديد": "New account", "حسابي": "My account", "حسابك بيخليك تتبع طلباتك وتوصل لمفضلتك من أي جهاز.": "Your account lets you track orders and reach your favorites from any device.", "خروج": "Sign out", "دخول": "Sign in", "رقم الموبايل المستخدم في الطلب": "Mobile number used in the order", "طلباتي": "My orders", "كلمة السر": "Password", "كلمة السر غلط": "Wrong password", "لسه مفيش طلبات على حسابك.": "No orders on your account yet.", "مسجل دخولك": "Signed in", "ملقيناش طلب بالبيانات دي. اتأكد من الرقم والموبايل.": "No order found with those details. Check the number and mobile.", "التاريخ": "Date", "السعر": "Price", "الكمية": "Qty", "المنتج": "Product", "المنتجات": "Products", "فيديو 360": "360 video", "كل قطعة من كل الجهات": "Every piece from every side", "360° تجريبي": "360° demo", "دي لقطات 360 تجريبية متولدة من صور قطع مشابهة، مش تصوير حقيقي لمنتجات ELPOP. اضغط على أي قطعة تفتح بشاشة كاملة وتقدر تحركها بإيدك.": "These demo 360 shots are generated from photos of similar pieces, not real footage of ELPOP products. Tap any piece to open it fullscreen and move it by hand."})DICT[__k]={"ELPOP — إيصال طلب": "ELPOP — order receipt", "اطبع الإيصال": "Print receipt", "الإيميل": "Email", "الشبكة مش متاحة دلوقتي. جرب تاني.": "Network unavailable right now. Try again.", "تتبع": "Track", "تتبع طلب برقمه": "Track an order by number", "تتبع طلبك": "Track your order", "تسجيل الدخول": "Sign in", "حالة الطلب": "Order status", "حساب جديد": "New account", "حسابي": "My account", "حسابك بيخليك تتبع طلباتك وتوصل لمفضلتك من أي جهاز.": "Your account lets you track orders and reach your favorites from any device.", "خروج": "Sign out", "دخول": "Sign in", "رقم الموبايل المستخدم في الطلب": "Mobile number used in the order", "طلباتي": "My orders", "كلمة السر": "Password", "كلمة السر غلط": "Wrong password", "لسه مفيش طلبات على حسابك.": "No orders on your account yet.", "مسجل دخولك": "Signed in", "ملقيناش طلب بالبيانات دي. اتأكد من الرقم والموبايل.": "No order found with those details. Check the number and mobile.", "التاريخ": "Date", "السعر": "Price", "الكمية": "Qty", "المنتج": "Product", "المنتجات": "Products", "فيديو 360": "360 video", "كل قطعة من كل الجهات": "Every piece from every side", "360° تجريبي": "360° demo", "دي لقطات 360 تجريبية متولدة من صور قطع مشابهة، مش تصوير حقيقي لمنتجات ELPOP. اضغط على أي قطعة تفتح بشاشة كاملة وتقدر تحركها بإيدك.": "These demo 360 shots are generated from photos of similar pieces, not real footage of ELPOP products. Tap any piece to open it fullscreen and move it by hand."}[__k];
var PREFIX=[
["فيديو من Pexels (مش منتجات ELPOP) • ","Video from Pexels (not ELPOP products) • "],
["مسجّل بحساب جوجل: ", "Signed in with Google: "], ["تمت الإضافة: ", "Added: "], ["مرحبًا ELPOP 👋 عايز أعرف تفاصيل: ", "Hi ELPOP 👋 I'd like details about: "], ["نفدت الكمية من: ", "Sold out: "], ["طلب جديد من ELPOP — رقم ", "New order from ELPOP — number "], ["رقم الطلب: ", "Order number: "], ["محتاجين: ", "We need: "]];
var KEY='elpop_lang';
var AR=/[\u0600-\u06FF]/;
function tr(s){
  if(!s||!AR.test(s))return s;
  var t=s.replace(/\s+/g,' ').trim();
  if(!t)return s;
  var lead=s.slice(0,s.indexOf(t.charAt(0))), trail=s.slice(s.indexOf(t.charAt(0))+t.length);
  var out=null;
  if(Object.prototype.hasOwnProperty.call(DICT,t))out=DICT[t];
  else{for(var i=0;i<PREFIX.length;i++){if(t.indexOf(PREFIX[i][0])===0){out=PREFIX[i][1]+t.slice(PREFIX[i][0].length);break;}}
    if(out==null&&t.slice(-4)===' ج.م')out=t.slice(0,-4).trim()+' EGP';}
  if(out!=null&&out.slice(-4)===' ج.م')out=out.slice(0,-4).trim()+' EGP';
  return out==null?s:lead+out+trail;
}
var seen=(typeof WeakSet!=='undefined')?new WeakSet():null;
function node(n){
  if(!n||n.nodeType!==3)return;
  var v=n.nodeValue;
  if(!AR.test(v))return;
  var nv=tr(v);
  if(nv!==v){n.nodeValue=nv;}
}
var ATTRS=['placeholder','aria-label','title','alt','value'];
function elem(el){
  if(el.nodeType===3){node(el);return;}
  if(el.nodeType!==1)return;
  var tag=el.tagName;
  if(tag==='SCRIPT'||tag==='STYLE')return;
  for(var i=0;i<ATTRS.length;i++){var a=el.getAttribute(ATTRS[i]);if(a&&AR.test(a)){var nv=tr(a);if(nv!==a)el.setAttribute(ATTRS[i],nv);}}
  var kids=el.childNodes;
  for(var j=0;j<kids.length;j++){try{elem(kids[j]);}catch(e){}}
}
function walk(root){elem(root||document.body);}
function meta(){
  var t=document.querySelector('title');if(t&&AR.test(t.textContent))t.textContent=tr(t.textContent.trim());
  ['description','og:title','og:description','twitter:title','twitter:description'].forEach(function(n){
    var m=document.querySelector('meta[name="'+n+'"],meta[property="'+n+'"]');
    if(m){var c=m.getAttribute('content');if(c&&AR.test(c))m.setAttribute('content',tr(c));}
  });
}
var obs=null;
function startObs(){
  if(obs)return;
  obs=new MutationObserver(function(muts){
    for(var i=0;i<muts.length;i++){
      try{
        var m=muts[i];
        if(m.type==='characterData'){node(m.target);}
        for(var j=0;j<m.addedNodes.length;j++)elem(m.addedNodes[j]);
      }catch(e){}
    }
  });
  obs.observe(document.body,{childList:true,subtree:true,characterData:true});
}
function apply(){
  document.documentElement.setAttribute('lang','en');
  document.documentElement.setAttribute('dir','ltr');
  try{meta();}catch(e){}
  try{walk();}catch(e){}
  try{startObs();}catch(e){}
}
function btn(){
  var nav=document.querySelector('header .nav');
  if(!nav||document.getElementById('langBtn'))return false;
  var b=document.createElement('button');
  b.id='langBtn';b.className='themebtn langbtn';b.setAttribute('aria-label','English / عربي');
  function paint(){b.textContent=(localStorage.getItem(KEY)==='en')?'ع':'EN';}
  b.onclick=function(){
    if(localStorage.getItem(KEY)==='en'){localStorage.setItem(KEY,'ar');location.reload();}
    else{localStorage.setItem(KEY,'en');apply();paint();}
  };
  nav.appendChild(b);paint();
  return true;
}
window.__i18n={tr:tr,walk:walk,startObs:startObs,applied:function(){return !!obs;}};
function boot(){
  var tries=0;var iv=setInterval(function(){if(btn()||++tries>15)clearInterval(iv);},400);
  if(localStorage.getItem(KEY)==='en'){apply();}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
"القاهرة": "Cairo",
"القليوبية": "Qalyubia",
"المنوفية": "Monufia",
"المنيا": "Minya",
"الوادي الجديد": "New Valley",
"بني سويف": "Beni Suef",
"بورسعيد": "Port Said",
"جنوب سيناء": "South Sinai",
"دمياط": "Damietta",
"سوهاج": "Sohag",
"شمال سيناء": "North Sinai",
"قنا": "Qena",
"كفر الشيخ": "Kafr El Sheikh",
"مطروح": "Matrouh",
"الأقصر": "Luxor",
". ابعتلنا التفاصيل على واتساب ونأكد الطلب.": ". Send us the details on WhatsApp and we'll confirm the order.",
". عدّل السلة وحاول تاني.": ". Edit the cart and try again.",
"0 ج.م": "0 EGP",
"ج.م": "EGP",
"01 / مجموعة": "Collection 01",
"02 / مجموعة": "Collection 02",
"03 / مجموعة": "Collection 03",
"بنستخدم اسمك وإيميلك من جوجل لتجهيز الطلب بس. مبنشاركهمش مع حد. تقدر تخرج في أي وقت من صفحة «المزيد».": "We only use your name and email from Google to prepare your order. We never share them. You can sign out anytime from the More page.",
"تسجيل الخروج": "Sign out",
"سجّل بجوجل": "Sign in with Google",
"كمّل كزائر": "Continue as guest",
"معاينة: زرار جوجل بيظهر هنا بعد ما نضيف الـ Client ID. دلوقتي مفيش تسجيل حقيقي.": "Preview: the Google button appears here once we add the Client ID. No real sign-in yet.",
"مفيش منتجات مطابقة. جرب كلمة تانية أو غيّر التصنيف.": "No matching products. Try another word or change the category.",
"ELPOP | البوب": "ELPOP",
"ELPOP | البوب — اكتشف أسلوبك": "ELPOP — Own your style",
"ELPOP مش مجرد متجر ملابس. دي مساحة تكتشف فيها ستايلك وتلبس اللي شبهك. Own your look. Own your moment.": "ELPOP is more than a clothing store. It's a space to discover your style and wear what feels like you. Own your look. Own your moment.",
"ELPOP — ملابس ستريت وير في مصر. اطلب على واتساب، الدفع عند الاستلام أو فودافون كاش أو إنستاباي.": "ELPOP — streetwear in Egypt. Order on WhatsApp, pay cash on delivery, Vodafone Cash, or InstaPay.",
"© 2026 ELPOP. جميع الحقوق محفوظة.": "© 2026 ELPOP. All rights reserved.",
"أضف القطعة للسلة، كمّل بياناتك وعنوانك، وبنأكد معاك على واتساب.": "Add the item to your cart, fill in your details and address, and we'll confirm with you on WhatsApp.",
"أطفال": "Kids",
"أطلب إزاي؟": "How do I order?",
"أهلاً بيك في ELPOP": "Welcome to ELPOP",
"أوفرسايز (واسعة)": "Oversize (wide fit)",
"إتمام الطلب": "Checkout",
"إتمام الطلب ←": "Checkout →",
"إغلاق": "Close",
"إلى": "to",
"إنستاباي": "InstaPay",
"ابعت الطلب على واتساب ←": "Send the order on WhatsApp →",
"ابعتلنا على واتساب وهنساعدك تختار.": "Message us on WhatsApp and we'll help you choose.",
"اختار المحافظة": "Choose your governorate",
"اختار عالمك": "Choose your world",
"اختيارات ELPOP": "ELPOP picks",
"اختيارات الموسم": "Season picks",
"اختيارات بذوق مختلف": "Picks with a different taste",
"استبدال واسترجاع سهل": "Easy exchange & returns",
"استكشف التصنيفات": "Explore categories",
"اسحب يمين وشمال": "Drag left and right",
"اسم الشارع، رقم العمارة، الدور، علامة مميزة": "Street name, building number, floor, landmark",
"اضغط على أي قطعة": "Tap any item",
"افتح المتجر من أيقونة على الشاشة الرئيسية، زي أي تطبيق، وبسرعة أكبر.": "Open the store from a home-screen icon, like any app, and faster.",
"اكتشف المجموعة": "Explore the collection",
"الأسئلة الشائعة": "FAQ",
"الأسعار والتوفر بنأكدهم معاك على واتساب قبل الشحن، والطلب بيتأكد بعد تواصلنا معاك.": "We confirm prices and availability with you on WhatsApp before shipping, and your order is confirmed after we contact you.",
"الإجمالي": "Total",
"الإجمالي:": "Total:",
"الإصدار الجديد": "New drop",
"الاستبدال والاسترجاع": "Exchange & returns",
"الاسم": "Name",
"الاسم بالكامل": "Full name",
"الاسم:": "Name:",
"البس": "Wear",
"التنقل": "Navigation",
"التوصيل": "Delivery",
"التوصيل بياخد قد إيه وبكام؟": "How long does delivery take and how much is it?",
"التوصيل بيتحدد على واتساب حسب المحافظة، والسعر النهائي بنأكده قبل الشحن.": "Delivery is set on WhatsApp by governorate, and we confirm the final price before shipping.",
"الحالة": "Status",
"الخامة والوزن:": "Fabric & weight:",
"الدفع": "Payment",
"الدفع عند الاستلام": "Cash on delivery",
"الدفع عند الاستلام، فودافون كاش، أو إنستاباي.": "Cash on delivery, Vodafone Cash, or InstaPay.",
"الرئيسية": "Home",
"الرابط ده هيتضاف قريباً.": "This link is coming soon.",
"السعر من": "Price from",
"السعر: الأعلى أولاً": "Price: high to low",
"السعر: الأقل أولاً": "Price: low to high",
"السلة": "Cart",
"السلة فاضية": "Your cart is empty",
"السلة فاضية — اختار حاجة تعجبك.": "Your cart is empty — pick something you like.",
"الشحن والتوصيل": "Shipping & delivery",
"الشروط والأحكام": "Terms & conditions",
"الطول (سم)": "Length (cm)",
"العرض (سم)": "Width (cm)",
"العناية بالقطعة:": "Care:",
"العنوان بالتفصيل": "Full address",
"العنوان:": "Address:",
"الفيديو بيتنقل للقطعة اللي اخترتها. اضغط على الفيديو للتشغيل والإيقاف، واسحب الشريط للتقديم. الفيديو ده عرض تجريبي متعمل من صور الكتالوج التجريبي، مش تصوير حقيقي.": "The video follows the item you pick. Tap the video to play and pause, and drag the bar to seek. This video is a demo made from the demo catalog photos, not real footage.",
"القائمة": "Menu",
"القصة:": "The story:",
"القياسات بالسنتيمتر هتتضاف بعد قياس القطع الفعلية. لو محتاج مقاسك دلوقتي اسأل على واتساب.": "Measurements in cm will be added after we measure the actual pieces. If you need your size now, ask on WhatsApp.",
"الكل": "All",
"اللون": "Color",
"المتجر": "Shop",
"المجموعات": "Collections",
"المحافظة": "Governorate",
"المحافظة:": "Governorate:",
"المدينة / المنطقة": "City / area",
"المدينة/المنطقة": "City / area",
"المزيد": "More",
"المفضلة": "Favorites",
"المقاس": "Size",
"المقر: القاهرة، مصر": "Based in Cairo, Egypt",
"الموبايل:": "Mobile:",
"الوضع الفاتح / الداكن": "Light / dark mode",
"باستخدامك للمتجر بتوافق على الشروط دي، وممكن نحدّثها مع الوقت.": "By using the store you agree to these terms, which we may update over time.",
"بتعرض المفضلة بس": "Showing favorites only",
"بنؤمن إن الأناقة في التفاصيل، وإن تجربة التسوق لازم تكون بنفس جودة المنتج.": "We believe elegance is in the details, and that the shopping experience should match the quality of the product.",
"بناطيل": "Pants",
"بنبعتلك الرقم على واتساب بعد تأكيد الطلب": "We'll send you the number on WhatsApp after the order is confirmed",
"بنبعتلك بيانات التحويل على واتساب": "We'll send you the transfer details on WhatsApp",
"بنطلون": "Pants",
"بنوصّل لمحافظات مصر. مدة وتكلفة التوصيل بتتحدد حسب محافظتك وبنأكدها معاك على واتساب قبل ما تأكد الطلب.": "We deliver to all of Egypt's governorates. Delivery time and cost depend on your governorate, and we confirm them with you on WhatsApp before you confirm the order.",
"بياناتك وعنوان التوصيل": "Your details & delivery address",
"بيتحدد حسب المحافظة وبنأكده معاك على واتساب قبل الشحن.": "Set by governorate and confirmed with you on WhatsApp before shipping.",
"تأكيد الطلب على واتساب ←": "Confirm the order on WhatsApp →",
"تابعنا": "Follow us",
"تثبيت التطبيق": "Install the app",
"تجربة تسوق سهلة": "Easy shopping experience",
"تجربة مختلفة من أول نقرة": "A different experience from the first tap",
"ترتيب مميز": "Featured",
"تسوق": "Shop",
"تسوق الآن": "Shop now",
"تسوق المجموعة ←": "Shop the collection →",
"تصفح واضح، تفاصيل منتجات منظمة، وسلة مشتريات بسيطة.": "Clear browsing, organized product details, and a simple cart.",
"تفاصيل المنتج": "Product details",
"تفاصيل بسيطة. حضور مختلف. اكتشف أحدث القطع اللي هتخلي إطلالتك تتكلم عنك.": "Simple details. Different presence. Discover the latest pieces that will make your look speak for you.",
"تم تسجيل طلبك": "Your order is in",
"تمام": "OK",
"تمام، فهمت": "Got it",
"تمت الإضافة:": "Added:",
"تواصل معنا": "Contact us",
"توصيل لجميع المحافظات": "Delivery to all governorates",
"تيشيرت": "T-shirt",
"تيشيرتات": "T-shirts",
"ثبّت ELPOP على موبايلك": "Install ELPOP on your phone",
"جاري تسجيل الطلب...": "Placing your order...",
"جاكيت": "Jacket",
"جاكيتات": "Jackets",
"جديد": "New",
"حريمي": "Women",
"حسب المنتج": "Depends on the product",
"خامات مختارة بعناية": "Carefully selected fabrics",
"خلي كل لوك": "Make every look",
"خليك جزء من عالم بيحتفل بالاختلاف والثقة في الأسلوب.": "Be part of a world that celebrates difference and confidence in style.",
"دفع آمن عند الاستلام": "Secure payment on delivery",
"دليل المقاسات": "Size guide",
"دليل المقاسات (S / M / L / XL)": "Size guide (S / M / L / XL)",
"دور على القطعة اللي في بالك...": "Search for the piece on your mind...",
"رجالي": "Men",
"رجعت لكل المنتجات": "Back to all products",
"رجوع": "Back",
"رجوع للصورة": "Back to photo",
"رقم الطلب": "Order number",
"رقم الموبايل (واتساب)": "Mobile number (WhatsApp)",
"رقم موبايل صحيح (01XXXXXXXXX)": "Valid mobile number (01XXXXXXXXX)",
"ستايل المدينة": "City style",
"ستريت وير": "Streetwear",
"سجّل بحساب جوجل عشان نعرفك ونجهّز طلباتك أسرع. التسجيل مجاني ومش بياخد غير اسمك وإيميلك.": "Sign in with Google so we know you and can prepare your orders faster. It's free and only takes your name and email.",
"سلة المشتريات": "Shopping cart",
"سياسة الخصوصية": "Privacy policy",
"شباب بستايل الشارع": "Street-style youth",
"شروط ومدة الاستبدال بنوضحها لك قبل تأكيد الطلب.": "We explain the exchange terms and window before you confirm the order.",
"شوف التفاصيل": "See details",
"شوف القطع بالحركة": "See the pieces in motion",
"صور وفيديوهات المنتجات وعرض الـ360 حالياً توضيحية لحد ما صور المنتجات الحقيقية تتضاف.": "Product photos, videos, and the 360 view are illustrative until real product photos are added.",
"طرق الدفع إيه؟": "What are the payment methods?",
"طريقة الدفع": "Payment method",
"طريقة الدفع:": "Payment method:",
"طلب جديد من ELPOP — رقم": "New order from ELPOP — number",
"عرض 360° من كل الزوايا (تجريبي)": "360° view from every angle (demo)",
"عرض الجمعة السوداء - خصم حتى 25%": "Black Friday offer - up to 25% off",
"عرض الـ360 مش متاح للقطعة دي لسه.": "The 360 view isn't available for this piece yet.",
"عرض الكل ←": "View all →",
"عرض تجريبي من صور المنتجات": "Demo made from product photos",
"عرض تجريبي: صور من 4 زوايا لقطعة مشابهة وزواياها المعكوسة، مش صور منتج ELPOP الحقيقي.": "Demo: photos from 4 angles of a similar piece and their mirrors, not the real ELPOP product.",
"عرض تجريبي: مفيش صور 360 حقيقية للقطعة دي لسه، ده تمثيل لقطعة مشابهة. هنستبدله بصور القطعة الحقيقية.": "Demo: no real 360 photos for this piece yet; this simulates a similar one. We'll replace it with the real piece's photos.",
"عن ELPOP": "About ELPOP",
"فودافون كاش": "Vodafone Cash",
"في سفاري": "In Safari",
"فيديو": "Video",
"فيديو تفاعلي": "Interactive video",
"فيديو ستايل شارع من Pexels (RDNE Stock project) • مش منتجات ELPOP": "Street-style video from Pexels (RDNE Stock project) • not ELPOP products",
"فيديو من Pexels (مش منتجات ELPOP) •": "Video from Pexels (not ELPOP products) •",
"قريباً": "Soon",
"قطع مميزة تستاهل تكون جزء من إطلالتك.": "Standout pieces that deserve a place in your look.",
"كتالوج تجريبي — الأسعار والتوفر بنأكدهم معاك على واتساب قبل الشحن": "Demo catalog — we confirm prices and availability with you on WhatsApp before shipping",
"كل رجالي": "All men",
"كل حريمي": "All women",
"كل ستريت وير": "All streetwear",
"كل التصنيفات": "All categories",
"كل المنتجات": "All products",
"لاقي ستايلك": "Find your style",
"له معنى.": "count.",
"لو القطعة وصلتك فيها عيب أو مقاسها مش مناسب، كلمنا على واتساب في أسرع وقت وهنرتب معاك الحل.": "If your piece arrives with a defect or the wrong size, message us on WhatsApp as soon as possible and we'll sort it out with you.",
"لوحة التحكم": "Dashboard",
"لوك ستريت": "Street look",
"لوك كاجوال": "Casual look",
"ليه ELPOP": "Why ELPOP",
"مثال: المهندسين": "e.g. Mohandessin",
"مجموعات متجددة بتوازن بين الموضة والراحة والعملية.": "Ever-changing collections balancing fashion, comfort, and practicality.",
"مجموعات مصممة لكل لحظة ولكل شخصية.": "Collections designed for every moment and every personality.",
"محتاجين:": "We need:",
"مختارات ELPOP": "ELPOP selection",
"مرحبًا ELPOP 👋": "Hi ELPOP 👋",
"مرحبًا ELPOP 👋 عايز أستفسر عن منتجاتكم.": "Hi ELPOP 👋 I'd like to ask about your products.",
"مساعدة": "Help",
"مسجل في النظام": "Registered",
"مسجل — هيتأكد على واتساب": "Registered — to be confirmed on WhatsApp",
"مش دلوقتي": "Not now",
"مش عارف مقاسي؟": "Don't know your size?",
"مش مجرد لبس... دي طريقتك في التعبير عن نفسك. قطع مختارة بتجمع بين الجرأة والراحة والتفاصيل المختلفة.": "Not just clothes... it's your way of expressing yourself. Picked pieces combining boldness, comfort, and distinct details.",
"مفيش دفع أونلاين على الموقع. بنأكد الطلب والتفاصيل معاك على واتساب الأول.": "No online payment on the site. We confirm the order and details with you on WhatsApp first.",
"مفيش منتجات أطفال لسه. هنضيفها لما تتجهز.": "No kids' products yet. We'll add them when they're ready.",
"مقاس، لون، وقت مناسب للتوصيل...": "Size, color, preferred delivery time...",
"ملابس حريمي": "Women's clothing",
"ملابس رجالي": "Men's clothing",
"ملاحظات (اختياري)": "Notes (optional)",
"ملاحظات:": "Notes:",
"من قائمة المتصفح (⋮) اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».": "From the browser menu (⋮) choose \"Install app\" or \"Add to Home Screen\".",
"منتج": "products",
"منتج من تشكيلة ELPOP. السعر النهائي والتوفر بنأكدهم على واتساب قبل الشحن.": "A piece from the ELPOP collection. We confirm the final price and availability on WhatsApp before shipping.",
"موسم جديد · طاقة جديدة": "New season · new energy",
"موضة بالحركة": "Fashion in motion",
"نفدت الكمية": "Sold out",
"نفدت الكمية حاليًا": "Currently sold out",
"هتتضاف بعد تأكيدها": "Added after confirmation",
"هتتضاف مع بيانات الخامة": "Added with the fabric info",
"هنتواصل معاك قبل الشحن لتأكيد بياناتك وعنوانك والقطعة والمقاس.": "We'll contact you before shipping to confirm your details, address, piece, and size.",
"هودي": "Hoodie",
"هوديز": "Hoodies",
"هويتك.": "your identity.",
"واتساب": "WhatsApp",
"وصل حديثاً": "Just arrived",
"١. اضغط زر المشاركة": "1. Tap the share button",
"٢. اختار «إضافة إلى الشاشة الرئيسية»": "2. Choose \"Add to Home Screen\"",
"٣. اضغط «إضافة»": "3. Tap \"Add\"",
"أضف للسلة": "Add to cart",
"إضافة سريعة": "Quick add",
"اسأل عنه على واتساب": "Ask about it on WhatsApp",
"نظرة سريعة": "Quick view",
"حذف": "Remove",
"داخل كزائر.": "Browsing as guest.",
"الصوت": "Sound"
};
for(var __k in {"ELPOP — إيصال طلب": "ELPOP — order receipt", "اطبع الإيصال": "Print receipt", "الإيميل": "Email", "الشبكة مش متاحة دلوقتي. جرب تاني.": "Network unavailable right now. Try again.", "تتبع": "Track", "تتبع طلب برقمه": "Track an order by number", "تتبع طلبك": "Track your order", "تسجيل الدخول": "Sign in", "حالة الطلب": "Order status", "حساب جديد": "New account", "حسابي": "My account", "حسابك بيخليك تتبع طلباتك وتوصل لمفضلتك من أي جهاز.": "Your account lets you track orders and reach your favorites from any device.", "خروج": "Sign out", "دخول": "Sign in", "رقم الموبايل المستخدم في الطلب": "Mobile number used in the order", "طلباتي": "My orders", "كلمة السر": "Password", "كلمة السر غلط": "Wrong password", "لسه مفيش طلبات على حسابك.": "No orders on your account yet.", "مسجل دخولك": "Signed in", "ملقيناش طلب بالبيانات دي. اتأكد من الرقم والموبايل.": "No order found with those details. Check the number and mobile.", "التاريخ": "Date", "السعر": "Price", "الكمية": "Qty", "المنتج": "Product", "المنتجات": "Products", "فيديو 360": "360 video", "كل قطعة من كل الجهات": "Every piece from every side", "360° تجريبي": "360° demo", "دي لقطات 360 تجريبية متولدة من صور قطع مشابهة، مش تصوير حقيقي لمنتجات ELPOP. اضغط على أي قطعة تفتح بشاشة كاملة وتقدر تحركها بإيدك.": "These demo 360 shots are generated from photos of similar pieces, not real footage of ELPOP products. Tap any piece to open it fullscreen and move it by hand."})DICT[__k]={"ELPOP — إيصال طلب": "ELPOP — order receipt", "اطبع الإيصال": "Print receipt", "الإيميل": "Email", "الشبكة مش متاحة دلوقتي. جرب تاني.": "Network unavailable right now. Try again.", "تتبع": "Track", "تتبع طلب برقمه": "Track an order by number", "تتبع طلبك": "Track your order", "تسجيل الدخول": "Sign in", "حالة الطلب": "Order status", "حساب جديد": "New account", "حسابي": "My account", "حسابك بيخليك تتبع طلباتك وتوصل لمفضلتك من أي جهاز.": "Your account lets you track orders and reach your favorites from any device.", "خروج": "Sign out", "دخول": "Sign in", "رقم الموبايل المستخدم في الطلب": "Mobile number used in the order", "طلباتي": "My orders", "كلمة السر": "Password", "كلمة السر غلط": "Wrong password", "لسه مفيش طلبات على حسابك.": "No orders on your account yet.", "مسجل دخولك": "Signed in", "ملقيناش طلب بالبيانات دي. اتأكد من الرقم والموبايل.": "No order found with those details. Check the number and mobile.", "التاريخ": "Date", "السعر": "Price", "الكمية": "Qty", "المنتج": "Product", "المنتجات": "Products", "فيديو 360": "360 video", "كل قطعة من كل الجهات": "Every piece from every side", "360° تجريبي": "360° demo", "دي لقطات 360 تجريبية متولدة من صور قطع مشابهة، مش تصوير حقيقي لمنتجات ELPOP. اضغط على أي قطعة تفتح بشاشة كاملة وتقدر تحركها بإيدك.": "These demo 360 shots are generated from photos of similar pieces, not real footage of ELPOP products. Tap any piece to open it fullscreen and move it by hand."}[__k];
var PREFIX=[
["فيديو من Pexels (مش منتجات ELPOP) • ","Video from Pexels (not ELPOP products) • "],
["مسجّل بحساب جوجل: ", "Signed in with Google: "], ["تمت الإضافة: ", "Added: "], ["مرحبًا ELPOP 👋 عايز أعرف تفاصيل: ", "Hi ELPOP 👋 I'd like details about: "], ["نفدت الكمية من: ", "Sold out: "], ["طلب جديد من ELPOP — رقم ", "New order from ELPOP — number "], ["رقم الطلب: ", "Order number: "], ["محتاجين: ", "We need: "]];
var KEY='elpop_lang';
var AR=/[\u0600-\u06FF]/;
function tr(s){
  if(!s||!AR.test(s))return s;
  var t=s.replace(/\s+/g,' ').trim();
  if(!t)return s;
  var lead=s.slice(0,s.indexOf(t.charAt(0))), trail=s.slice(s.indexOf(t.charAt(0))+t.length);
  var out=null;
  if(Object.prototype.hasOwnProperty.call(DICT,t))out=DICT[t];
  else{for(var i=0;i<PREFIX.length;i++){if(t.indexOf(PREFIX[i][0])===0){out=PREFIX[i][1]+t.slice(PREFIX[i][0].length);break;}}
    if(out==null&&t.slice(-4)===' ج.م')out=t.slice(0,-4).trim()+' EGP';}
  if(out!=null&&out.slice(-4)===' ج.م')out=out.slice(0,-4).trim()+' EGP';
  return out==null?s:lead+out+trail;
}
var seen=(typeof WeakSet!=='undefined')?new WeakSet():null;
function node(n){
  if(!n||n.nodeType!==3)return;
  var v=n.nodeValue;
  if(!AR.test(v))return;
  var nv=tr(v);
  if(nv!==v){n.nodeValue=nv;}
}
var ATTRS=['placeholder','aria-label','title','alt','value'];
function elem(el){
  if(el.nodeType===3){node(el);return;}
  if(el.nodeType!==1)return;
  var tag=el.tagName;
  if(tag==='SCRIPT'||tag==='STYLE')return;
  for(var i=0;i<ATTRS.length;i++){var a=el.getAttribute(ATTRS[i]);if(a&&AR.test(a)){var nv=tr(a);if(nv!==a)el.setAttribute(ATTRS[i],nv);}}
  var kids=el.childNodes;
  for(var j=0;j<kids.length;j++){try{elem(kids[j]);}catch(e){}}
}
function walk(root){elem(root||document.body);}
function meta(){
  var t=document.querySelector('title');if(t&&AR.test(t.textContent))t.textContent=tr(t.textContent.trim());
  ['description','og:title','og:description','twitter:title','twitter:description'].forEach(function(n){
    var m=document.querySelector('meta[name="'+n+'"],meta[property="'+n+'"]');
    if(m){var c=m.getAttribute('content');if(c&&AR.test(c))m.setAttribute('content',tr(c));}
  });
}
var obs=null;
function startObs(){
  if(obs)return;
  obs=new MutationObserver(function(muts){
    for(var i=0;i<muts.length;i++){
      try{
        var m=muts[i];
        if(m.type==='characterData'){node(m.target);}
        for(var j=0;j<m.addedNodes.length;j++)elem(m.addedNodes[j]);
      }catch(e){}
    }
  });
  obs.observe(document.body,{childList:true,subtree:true,characterData:true});
}
function apply(){
  document.documentElement.setAttribute('lang','en');
  document.documentElement.setAttribute('dir','ltr');
  try{meta();}catch(e){}
  try{walk();}catch(e){}
  try{startObs();}catch(e){}
}
function btn(){
  var nav=document.querySelector('header .nav');
  if(!nav||document.getElementById('langBtn'))return false;
  var b=document.createElement('button');
  b.id='langBtn';b.className='themebtn langbtn';b.setAttribute('aria-label','English / عربي');
  function paint(){b.textContent=(localStorage.getItem(KEY)==='en')?'ع':'EN';}
  b.onclick=function(){
    if(localStorage.getItem(KEY)==='en'){localStorage.setItem(KEY,'ar');location.reload();}
    else{localStorage.setItem(KEY,'en');apply();paint();}
  };
  nav.appendChild(b);paint();
  return true;
}
window.__i18n={tr:tr,walk:walk,startObs:startObs,applied:function(){return !!obs;}};
function boot(){
  var tries=0;var iv=setInterval(function(){if(btn()||++tries>15)clearInterval(iv);},400);
  if(localStorage.getItem(KEY)==='en'){apply();}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();

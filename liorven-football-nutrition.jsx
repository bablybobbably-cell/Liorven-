import React, { useMemo, useState } from "react";
import { Activity, ArrowLeft, BookOpen, ChefHat, ChevronLeft, Clock3, Droplets, Flame, Globe2, Leaf, Play, ShieldCheck, Sparkles, Users, Utensils, Wheat } from "lucide-react";
import "./nutrition.css";

const modules = [
  { id:"food", icon:Leaf, title:"موسوعة الطعام", en:"FOOD LIBRARY", desc:"افهم مكونات أكلك، وفوائده، وطرق إدخاله في وجباتك.", image:"https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=1000&q=85", tag:"تعلّم الأساسيات" },
  { id:"kitchen", icon:ChefHat, title:"مطبخ لاعب الكرة", en:"FOOTBALL KITCHEN", desc:"وصفات منزلية مصوّرة بمكونات متاحة وبدائل تناسب ميزانيتك.", image:"https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1000&q=85", tag:"وصفات عملية" },
  { id:"training", icon:Activity, title:"أيام التدريب والمباريات", en:"TRAINING & MATCH DAY", desc:"تعرّف على توقيت الوجبات والسوائل والتعافي بصورة مبسطة.", image:"https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1000&q=85", tag:"استعد بذكاء" },
  { id:"youth", icon:Users, title:"تغذية الناشئين والأسرة", en:"YOUTH & FAMILY", desc:"محتوى يراعي النمو، ويمنح الأسرة أدوات عملية لدعم اللاعب.", image:"https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=1000&q=85", tag:"النمو أولًا" },
  { id:"hydration", icon:Droplets, title:"مركز الترطيب", en:"HYDRATION HUB", desc:"افهم احتياجات السوائل التي تتغير مع الطقس والجهد والعمر.", image:"https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&w=1000&q=85", tag:"وازن سوائلك" },
];

const videoLessons = [
  {id:"intro",group:"أساسيات التغذية",title:"كيف تدعم التغذية لاعب كرة القدم؟",duration:"2:30",summary:"مقدمة مبسطة عن تنوع الطعام وعلاقته بالطاقة والتعلم والتعافي.",points:["التنوع بدل الاعتماد على طعام واحد.","اختيار وجبات مألوفة ومتوازنة.","اختلاف الاحتياجات بين اللاعبين."]},
  {id:"food-groups",group:"أساسيات التغذية",title:"مجموعات الطعام على مائدة اللاعب",duration:"2:45",summary:"التعرف على الكربوهيدرات والبروتين والدهون والخضروات والفاكهة.",points:["ما وظيفة كل مجموعة بصورة عامة؟","كيف نجمع أكثر من مجموعة في الوجبة؟","أمثلة من أطعمة متاحة محليًا."]},
  {id:"before-match",group:"التدريب والمباريات",title:"ماذا آكل قبل التدريب والمباراة؟",duration:"2:40",summary:"اختيار وجبة مألوفة وتوقيت يناسب اللاعب دون تجربة أطعمة جديدة قبل اللعب.",points:["أمثلة لوجبات مألوفة.","مراعاة وقت الوجبة والهضم.","تجنب الوجبات الثقيلة غير المعتادة."]},
  {id:"during-match",group:"التدريب والمباريات",title:"الأكل والشرب أثناء النشاط",duration:"2:20",summary:"فهم إتاحة السوائل والراحة والتعامل مع اختلاف مدة النشاط والطقس.",points:["إتاحة الماء خلال النشاط.","الانتباه للحرارة وشدة الجهد.","عدم شرب كميات كبيرة دفعة واحدة."]},
  {id:"after-match",group:"التدريب والمباريات",title:"التغذية بعد التدريب والتعافي",duration:"2:50",summary:"أفكار عامة للجمع بين الكربوهيدرات والبروتين والسوائل بعد النشاط.",points:["وجبة متنوعة بعد اللعب.","أمثلة من مطبخ اللاعب.","النوم والراحة جزء من التعافي."]},
  {id:"hydration",group:"الترطيب",title:"دليل الترطيب للاعب كرة القدم",duration:"2:35",summary:"مبادئ عامة للسوائل وملاحظة إشارات الجسم والتعامل مع الجو الحار.",points:["إتاحة الماء بانتظام.","علامات تستحق الانتباه وليست تشخيصًا.","متى نوقف النشاط ونطلب المساعدة؟"]},
  {id:"youth",group:"الناشئون والأسرة",title:"تغذية الناشئين ودعم النمو",duration:"2:55",summary:"رسائل للأسرة واللاعب تضع النمو والطاقة الكافية قبل الأرقام وشكل الجسم.",points:["اختلاف الاحتياجات مع العمر والنمو.","تجنب الحميات والمقارنة.","متى نلجأ لمختص مؤهل؟"]},
  {id:"family",group:"الناشئون والأسرة",title:"دور الأسرة في إعداد وجبات اللاعب",duration:"2:25",summary:"خطوات عملية لتوفير وجبات متنوعة ودعم استقلالية اللاعب تدريجيًا.",points:["تنظيم الوجبات بهدوء.","إشراك اللاعب في الاختيار والتحضير.","احترام خصوصية اللاعب البالغ."]},
  {id:"food-safety",group:"سلامة الطعام",title:"سلامة الطعام من الشراء إلى التقديم",duration:"2:45",summary:"النظافة والفصل بين النيء والمطهو والطهي والتبريد الآمن.",points:["نظافة اليدين والأدوات.","منع التلوث التبادلي.","الحفظ والتعامل مع الطعام المشكوك فيه."]},
  {id:"allergy",group:"سلامة الطعام",title:"الحساسية وقراءة ملصقات الطعام",duration:"2:15",summary:"كيف نراجع المكونات ومسببات الحساسية ونتجنب التلوث التبادلي.",points:["قراءة قائمة المكونات.","الانتباه لمسببات الحساسية.","طلب مساعدة مختص عند وجود حساسية."]}
];

const foods = [
  {name:"البيض",category:"بروتين",summary:"مصدر للبروتين وعناصر غذائية متنوعة.",uses:"يمكن إدخاله في الإفطار أو وجبة رئيسية ضمن تنوع غذائي.",allergy:"قد يسبب حساسية لدى بعض الأشخاص."},
  {name:"العدس",category:"بروتين نباتي",summary:"يوفر البروتين النباتي والكربوهيدرات والألياف.",uses:"يُستخدم في الشوربة أو مع الأرز والخضروات.",allergy:"انتبه للحساسية الفردية والتلوث التبادلي."},
  {name:"الأرز",category:"كربوهيدرات",summary:"مصدر للكربوهيدرات التي تمد الجسم بالطاقة.",uses:"يمكن تقديمه مع الخضروات ومصدر بروتين.",allergy:"افحص الإضافات والتلوث التبادلي."},
  {name:"الشوفان",category:"كربوهيدرات",summary:"يحتوي على كربوهيدرات وألياف.",uses:"يُحضّر مع الحليب أو بدائله والفاكهة.",allergy:"قد يحدث تلوث بالجلوتين أثناء التصنيع؛ راجع الملصق."},
  {name:"زيت الزيتون",category:"دهون",summary:"مصدر للدهون غير المشبعة.",uses:"يُستخدم ضمن وجبات متنوعة.",allergy:"تحقق من الحساسية الفردية."},
  {name:"الزبادي",category:"ألبان",summary:"يوفر البروتين والكالسيوم بحسب النوع.",uses:"يمكن تناوله مع الفاكهة أو ضمن وجبة خفيفة.",allergy:"يحتوي على الحليب وقد لا يناسب حساسية الحليب."},
  {name:"الموز",category:"فاكهة",summary:"فاكهة توفر الكربوهيدرات والبوتاسيوم.",uses:"يمكن تناوله كجزء من وجبة أو وجبة خفيفة.",allergy:"الحساسية نادرة لكنها ممكنة."},
  {name:"السبانخ",category:"خضروات",summary:"تحتوي على الفولات والحديد النباتي ومغذيات أخرى.",uses:"تُضاف مطهية أو طازجة إلى وجبات متنوعة.",allergy:"اغسلها جيدًا وتحقق من التحمل الفردي."},
  {name:"الفول",category:"بروتين نباتي",summary:"يوفر البروتين النباتي والألياف والكربوهيدرات.",uses:"يمكن تناوله مطهوًا مع الخبز والخضروات ضمن وجبة متنوعة.",allergy:"قد لا يناسب بعض الأشخاص؛ راعِ التحمل الفردي."},
  {name:"الحمص",category:"بروتين نباتي",summary:"يحتوي على البروتين النباتي والألياف.",uses:"يُضاف إلى السلطات أو يُحضّر كطبق جانبي.",allergy:"ينتمي إلى البقوليات وقد تحدث حساسية لدى بعض الأشخاص."},
  {name:"الدجاج",category:"بروتين",summary:"مصدر للبروتين، وتختلف الدهون بحسب القطعة وطريقة التحضير.",uses:"يُقدّم مطهوًا جيدًا مع الأرز أو الخبز والخضروات.",allergy:"تحقق من التتبيلات والصلصات، وتأكد من الطهي والتخزين الآمن."},
  {name:"التونة",category:"بروتين",summary:"توفر البروتين، وقد تختلف كمية الملح بحسب المنتج.",uses:"يمكن إضافتها إلى الساندويتشات أو السلطات.",allergy:"السمك من مسببات الحساسية الشائعة؛ راجع الملصق."},
  {name:"المكرونة",category:"كربوهيدرات",summary:"مصدر للكربوهيدرات، ويختلف محتواها بحسب نوع الحبوب.",uses:"تُقدّم مع الخضروات ومصدر بروتين وصلصة مناسبة.",allergy:"قد تحتوي على القمح والجلوتين؛ تحقق من الملصق."},
  {name:"البطاطا الحلوة",category:"كربوهيدرات",summary:"توفر الكربوهيدرات والألياف ومركبات نباتية مثل بيتا كاروتين.",uses:"تُخبز أو تُسلق وتُقدّم ضمن وجبة متنوعة.",allergy:"تحقق من التحمل الفردي والإضافات المستخدمة."},
  {name:"الخبز البلدي",category:"كربوهيدرات",summary:"يوفر الكربوهيدرات، وقد يساهم النوع المصنوع من الحبوب الكاملة بالألياف.",uses:"يمكن تناوله مع الفول أو البيض أو الجبن والخضروات.",allergy:"غالبًا يحتوي على القمح والجلوتين."},
  {name:"البرتقال",category:"فاكهة",summary:"يوفر فيتامين C والماء والكربوهيدرات.",uses:"يُؤكل طازجًا كجزء من تنوع الفاكهة اليومي.",allergy:"الحساسية غير شائعة لكنها ممكنة."},
  {name:"الطماطم",category:"خضروات",summary:"تحتوي على الماء وفيتامينات ومركبات نباتية.",uses:"تُضاف طازجة إلى السلطات أو تُطهى في الصلصات.",allergy:"اغسلها جيدًا وراعِ التحمل الفردي."},
  {name:"اللبن",category:"ألبان",summary:"يوفر البروتين والكالسيوم، وتختلف مكوناته بحسب النوع.",uses:"يمكن تناوله ضمن وجبة أو وصفة مناسبة.",allergy:"يحتوي على الحليب وقد لا يناسب حساسية الحليب أو عدم تحمّل اللاكتوز."},
  {name:"المكسرات",category:"دهون",summary:"توفر دهونًا غير مشبعة وبروتينًا وأليافًا بحسب النوع.",uses:"تُضاف بكميات مناسبة إلى وجبات متنوعة، مع مراعاة العمر والسلامة.",allergy:"من مسببات الحساسية الشائعة؛ تجنبها عند وجود حساسية، ولا تقدم المكسرات الكاملة للأطفال الصغار بسبب خطر الاختناق."},
  {name:"الجبن الأبيض",category:"ألبان",summary:"يوفر البروتين والكالسيوم، وقد تختلف كمية الملح والدهون بين الأنواع.",uses:"يمكن إضافته إلى الخبز مع الخضروات كوجبة بسيطة.",allergy:"يحتوي على الحليب؛ راجع الملصق وانتبه لمحتوى الملح."},
  {name:"السردين",category:"بروتين وأسماك",summary:"يوفر البروتين ودهون أوميغا-3، وتختلف كمية الملح بحسب طريقة الحفظ.",uses:"يمكن تقديمه مع الخبز أو الأرز والخضروات بعد التأكد من إزالة الشوك بعناية.",allergy:"السمك من مسببات الحساسية الشائعة؛ راجع الملصق ومصدر المنتج."},
  {name:"البطاطس",category:"كربوهيدرات",summary:"مصدر للكربوهيدرات والبوتاسيوم، وتختلف طريقة التحضير في أثرها على الوجبة.",uses:"تُسلق أو تُخبز وتُقدم مع خضروات ومصدر بروتين.",allergy:"تحقق من الإضافات والزيوت والتوابل المستخدمة."},
  {name:"الجزر",category:"خضروات",summary:"يوفر أليافًا ومركبات نباتية منها بيتا كاروتين.",uses:"يُؤكل مغسولًا جيدًا أو يضاف إلى الشوربة والوجبات المطهية.",allergy:"اغسله جيدًا وراعِ التحمل الفردي."},
  {name:"الخيار",category:"خضروات",summary:"غني بالماء ويمكن أن يضيف تنوعًا وانتعاشًا للوجبات.",uses:"يُقدم مغسولًا ضمن السلطة أو بجانب الساندويتشات.",allergy:"اغسله جيدًا وتحقق من التحمل الفردي."},
  {name:"التمر",category:"فاكهة",summary:"يوفر كربوهيدرات وأليافًا، ويُعد من الفواكه المجففة.",uses:"يمكن تناوله ضمن وجبة أو وجبة خفيفة مع مراعاة الكمية والتنوع.",allergy:"تحقق من الإضافات أو الحشوات في المنتجات الجاهزة."}
];

const trainingStages = [
  {id:"before",number:"01",title:"قبل التدريب أو المباراة",subtitle:"استعداد وطاقة",summary:"اختر وجبة مألوفة ومتوازنة تمنحك الطاقة وتناسب وقتك وقدرتك على الهضم.",ideas:["أرز أو مكرونة مع دجاج مطهو جيدًا.","خبز مع بيض مطهو وخضروات.","شوفان بالحليب أو بديل مناسب مع فاكهة."],recipeNames:["شوفان بالحليب والفاكهة","ساندويتش البيض والخضروات"],tip:"تجنب تجربة طعام جديد أو وجبة ثقيلة غير معتادة قبل المشاركة مباشرة."},
  {id:"during",number:"02",title:"أثناء النشاط",subtitle:"سوائل واستمرارية",summary:"اجعل شرب السوائل متاحًا بانتظام، وعدّل احتياجك بحسب الحرارة وشدة الجهد ومدة اللعب.",ideas:["ماء متاح قبل وأثناء وبعد النشاط.","في الأجواء الحارة أو الجهد الطويل، انتبه لفقد السوائل والأملاح.","اتبع إرشادات الجهاز الطبي أو المختص عند وجود حالة صحية."],recipeNames:[],tip:"لا تنتظر العطش الشديد، ولا تفرض كميات كبيرة من الماء دفعة واحدة."},
  {id:"after",number:"03",title:"بعد التدريب أو المباراة",subtitle:"تعافٍ وتغذية",summary:"اجمع بين مصدر للكربوهيدرات ومصدر للبروتين، مع سوائل ووجبة متنوعة.",ideas:["أرز مع عدس أو دجاج وخضروات.","ساندويتش بيض مع فاكهة.","زبادي مع شوفان وفاكهة إذا كان مناسبًا لك."],recipeNames:["طبق الأرز والدجاج والخضروات","شوربة العدس بالخضروات","ساندويتش البيض والخضروات"],tip:"الراحة والنوم والتغذية المنتظمة جزء من التعافي، ولا توجد وجبة سحرية تعوّضها."}
];

const youthGuides = {
  "6–9 سنوات": {title:"التعوّد على التنوع",text:"قدّم أطعمة متنوعة ومألوفة، واجعل الوجبات وأوقات الراحة منتظمة وهادئة. ركّز على الاستمتاع بالطعام والنمو، لا على الأرقام أو شكل الجسم.",family:"ساعد الطفل على تناول وجبة قبل النشاط بوقت مناسب، ووفّر الماء والوجبات المعتادة، مع تجنب الضغط أو المقارنة."},
  "10–12 سنة": {title:"دعم النمو والنشاط",text:"تتغير الشهية والاحتياجات مع النمو والحركة. شجّع التنوع بين الحبوب والخضروات والفاكهة ومصادر البروتين والألبان أو بدائلها المناسبة.",family:"راقب انتظام الوجبات وتوفر الطعام بعد التدريب، واسأل الطفل عن شعوره وطاقته بدل التركيز على الوزن."},
  "13–15 سنة": {title:"مرحلة تغيرات النمو",text:"قد تختلف سرعة النمو وتوقيت البلوغ من لاعب لآخر. تجنب تقليل الطعام أو اتباع حميات بسبب مقارنة الزملاء؛ النمو والطاقة الكافية أولوية.",family:"استمع للاعب، واحرص على وجبات منزلية متنوعة، واستعن بمختص مؤهل عند وجود قلق حول النمو أو التغذية."},
  "16–18 سنة": {title:"استقلالية مع وعي",text:"ساعد اللاعب على تعلّم اختيار وجبات متوازنة، والتخطيط للطعام حول الدراسة والتدريب، وفهم أهمية النوم والترطيب والتعافي.",family:"علّم مهارات التسوق والتحضير وقراءة ملصقات الطعام، مع بقاء الدعم الأسري متاحًا دون رقابة محرجة أو ضغط."},
  "فوق 18": {title:"عادات تناسب المسؤولية الشخصية",text:"تختلف الاحتياجات بحسب النشاط والصحة والروتين. تعلّم المبادئ العامة، واطلب تقييمًا فرديًا عند الحاجة بدل الاعتماد على نصائح عامة.",family:"اللاعب البالغ يقرر مشاركة بياناته الصحية أو طلب دعم الأسرة بنفسه."}
};

const recipes = [
  { name:"طبق الأرز والدجاج والخضروات", type:"وجبة رئيسية", time:"25 دقيقة", image:"https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=800&q=85", note:"مثال تعليمي لوجبة متوازنة", ingredients:["أرز","دجاج مطهو جيدًا","خضروات متنوعة","قليل من الزيت والتوابل المناسبة"], steps:["اغسل الأرز واطهه بالطريقة المعتادة.","اطهُ الدجاج جيدًا حتى ينضج تمامًا.","قدّم الدجاج مع الأرز والخضروات المطهوة أو الطازجة حسب التفضيل."], alternatives:["يمكن استبدال الدجاج بالبقول أو مصدر بروتين آخر مناسب.","اختر الخضروات المتاحة محليًا."], allergens:"تحقق من التوابل والصلصات الجاهزة لاحتمال احتوائها على مسببات حساسية." },
  { name:"شوفان بالحليب والفاكهة", type:"إفطار", time:"10 دقائق", image:"https://images.unsplash.com/photo-1517673132405-a56a62b18caf?auto=format&fit=crop&w=800&q=85", note:"مكونات بسيطة ومتاحة", ingredients:["شوفان","حليب أو بديل مناسب","فاكهة موسمية","قرفة اختيارية"], steps:["ضع الشوفان مع الحليب في وعاء.","سخّنه مع التقليب حتى يصل للقوام المناسب.","أضف الفاكهة بعد التحضير."], alternatives:["يمكن استخدام الزبادي بدلًا من الحليب حسب الوصفة والتحمل.","اختر فاكهة الموسم لتقليل التكلفة."], allergens:"الحليب من مسببات الحساسية الشائعة؛ افحص ملصق البدائل الجاهزة." },
  { name:"ساندويتش البيض والخضروات", type:"وجبة خفيفة", time:"12 دقيقة", image:"https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=800&q=85", note:"بدائل حسب التفضيلات", ingredients:["بيض مطهو جيدًا","خبز مناسب","خضروات مغسولة","إضافات حسب الرغبة"], steps:["اطهُ البيض جيدًا.","اغسل الخضروات وجهّزها.","ضع المكونات داخل الخبز وقدّمها طازجة."], alternatives:["يمكن اختيار خبز متاح يناسب الاحتياجات الغذائية.","يمكن استبدال البيض بمصدر بروتين آخر مناسب."], allergens:"البيض والقمح من مسببات الحساسية الشائعة؛ راجع المكونات والملصقات." },
  { name:"شوربة العدس بالخضروات", type:"وجبة منزلية", time:"30 دقيقة", image:"https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=800&q=85", note:"اختيار اقتصادي بمكونات متاحة", ingredients:["عدس مغسول","بصل وجزر وطماطم","ماء أو مرق مناسب","كمون وتوابل حسب الرغبة"], steps:["اغسل العدس والخضروات جيدًا.","اطهُ المكونات في الماء حتى تلين تمامًا.","يمكن خلط الشوربة حسب القوام المرغوب، ثم قدّمها دافئة."], alternatives:["استخدم الخضروات المتاحة في الموسم.","قدّم معها خبزًا مناسبًا لوجبة أكثر تنوعًا."], allergens:"تحقق من مكونات المرق الجاهز والتوابل، وراعِ حساسية البقوليات الفردية." },
  { name:"مكرونة بصلصة الطماطم والحمص", type:"وجبة رئيسية", time:"25 دقيقة", image:"https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=800&q=85", note:"وجبة نباتية بمكونات بسيطة", ingredients:["مكرونة","طماطم طازجة أو صلصة منزلية","حمص مطهو جيدًا","ثوم وزيت وتوابل مناسبة"], steps:["اطهُ المكرونة حسب تعليمات العبوة.","حضّر صلصة الطماطم على نار هادئة حتى تنضج.","أضف الحمص المطهو ثم قلّب الصلصة مع المكرونة."], alternatives:["يمكن استخدام العدس المطهو بدل الحمص.","استخدم الطماطم الموسمية أو المعلبة مع مراجعة الملصق."], allergens:"قد تحتوي المكرونة على القمح والجلوتين؛ راجع ملصق المنتج وتحقق من أي إضافات." },
  { name:"بطاطا حلوة بالزبادي", type:"وجبة خفيفة", time:"20 دقيقة", image:"https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=800&q=85", note:"تحضير بسيط دون قلي", ingredients:["بطاطا حلوة","زبادي سادة مناسب","قرفة أو أعشاب حسب الرغبة"], steps:["اغسل البطاطا جيدًا.","اخبزها أو اسلقها حتى تلين تمامًا.","اتركها تبرد لدرجة مناسبة ثم قدّمها مع الزبادي."], alternatives:["يمكن تقديم البطاطا وحدها أو مع مصدر بروتين مناسب آخر.","اختر زباديًا سادة أو بديلًا مناسبًا حسب التحمل."], allergens:"الزبادي يحتوي على الحليب؛ لا تستخدمه عند وجود حساسية الحليب، وافحص البدائل." },
];

export default function LIORVENFootballNutrition() {
  const [activeModule, setActiveModule] = useState("food");
  const [ageGroup, setAgeGroup] = useState("13–15 سنة");
  const [showAll, setShowAll] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [foodSearch, setFoodSearch] = useState("");
  const [foodCategory, setFoodCategory] = useState("الكل");
  const [recipeSearch, setRecipeSearch] = useState("");
  const [recipeType, setRecipeType] = useState("الكل");
  const [activeTrainingStage, setActiveTrainingStage] = useState("before");
  const [selectedFood, setSelectedFood] = useState(null);
  const [videoSearch, setVideoSearch] = useState("");
  const [videoGroup, setVideoGroup] = useState("الكل");
  const [selectedVideo, setSelectedVideo] = useState(null);
  const foodCategories = ["الكل","كربوهيدرات","بروتين","بروتين نباتي","بروتين وأسماك","دهون","ألبان","فاكهة","خضروات"];
  const filteredFoods = foods.filter(food => (foodCategory === "الكل" || food.category === foodCategory) && (food.name.includes(foodSearch.trim()) || food.summary.includes(foodSearch.trim())));
  const recipeTypes = ["الكل", ...new Set(recipes.map(recipe => recipe.type))];
  const filteredRecipes = recipes.filter(recipe => (recipeType === "الكل" || recipe.type === recipeType) && (recipe.name.includes(recipeSearch.trim()) || recipe.note.includes(recipeSearch.trim()) || recipe.ingredients.some(item => item.includes(recipeSearch.trim()))));
  const visibleRecipes = showAll || recipeSearch.trim() || recipeType !== "الكل" ? filteredRecipes : filteredRecipes.slice(0, 3);
  const selected = useMemo(() => modules.find(x => x.id === activeModule) || modules[0], [activeModule]);
  return <div className="nutrition-page" dir="rtl">
    <section className="nutrition-hero">
      <div className="nutrition-hero-glow" />
      <div className="nutrition-hero-copy">
        <div className="nutrition-eyebrow"><span /> LIORVEN PERFORMANCE NETWORK <span /></div>
        <div className="nutrition-brandline"><span className="nutrition-brand-mark"><Leaf size={23}/></span><span>LIORVEN <b>FOOTBALL NUTRITION</b></span></div>
        <h1>غذاؤك جزء من<br/><em>قوتك داخل الملعب.</em></h1>
        <p>تعلّم كيف تختار وجباتك، وتفهم احتياجات جسمك، وتستعد للتدريب والمباريات بوعي — خطوة بخطوة.</p>
        <div className="nutrition-hero-actions"><a href="#nutrition-path" className="nutrition-primary">ابدأ رحلتك <ArrowLeft size={17}/></a><a href="#nutrition-kitchen" className="nutrition-ghost"><Play size={15}/> اكتشف مطبخ اللاعب</a></div>
        <div className="nutrition-proof"><span><ShieldCheck size={16}/> محتوى تعليمي موثوق</span><span><Globe2 size={16}/> مناسب لثقافات العالم</span><span><Sparkles size={16}/> مجاني في الأساس</span></div>
      </div>
      <div className="nutrition-hero-visual">
        <div className="nutrition-orbit orbit-one"/><div className="nutrition-orbit orbit-two"/>
        <div className="nutrition-hero-photo"><img src="https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=1200&q=90" alt="وجبة صحية متنوعة"/></div>
        <div className="nutrition-float nutrition-float-top"><Wheat size={18}/><span>توازن غذائي</span></div>
        <div className="nutrition-float nutrition-float-bottom"><Droplets size={18}/><span>ترطيب ذكي</span></div>
        <div className="nutrition-stamp"><span>PLAY</span><b>STRONG</b><small>EAT SMART</small></div>
      </div>
      <div className="nutrition-hero-foot"><span>01 / LEARN</span><span>FOOD · FUEL · RECOVERY</span><span>SCROLL TO EXPLORE ↓</span></div>
    </section>

    <section className="nutrition-intro" id="nutrition-path">
      <div><span className="nutrition-kicker">YOUR DAILY ADVANTAGE</span><h2>مش نظام أكل جاهز للجميع.<br/><em>دي معرفة تساعدك تختار صح.</em></h2></div>
      <p>كل لاعب مختلف. العمر، والنشاط، والحالة الصحية، والطقس، والأطعمة المتاحة والميزانية كلها عوامل مهمة. هنا تتعلم الأساسيات دون وصفات موحدة أو وعود غير واقعية.</p>
    </section>

    <section className="nutrition-modules">
      <div className="nutrition-section-head"><div><span className="nutrition-kicker">EXPLORE THE ACADEMY</span><h2>اكتشف عالم التغذية الكروية</h2></div><span className="nutrition-index">01 — 05</span></div>
      <div className="nutrition-module-grid">
        {modules.map((item, i) => { const Icon=item.icon; return <button type="button" key={item.id} aria-pressed={activeModule===item.id} className={`nutrition-module-card ${activeModule===item.id?"is-active":""}`} onClick={()=>setActiveModule(item.id)}>
          <img src={item.image} alt="" loading="lazy" decoding="async"/><span className="nutrition-card-shade"/><span className="nutrition-card-number">0{i+1}</span><span className="nutrition-card-icon"><Icon size={20}/></span><span className="nutrition-card-copy"><small>{item.en}</small><b>{item.title}</b><span>{item.desc}</span></span><span className="nutrition-card-arrow"><ChevronLeft size={18}/></span>
        </button>})}
      </div>
      <div className="nutrition-module-detail"><div><span className="nutrition-kicker">SELECTED LEARNING PATH</span><h3>{selected.title}</h3><p>{selected.desc}</p></div><span className="nutrition-detail-tag">{selected.tag}</span></div>
    </section>

    <section className="nutrition-video-library" id="nutrition-videos">
      <div className="nutrition-section-head"><div><span className="nutrition-kicker">LIORVEN VIDEO ACADEMY</span><h2>اتعلّم بالفيديو.. خطوة بخطوة.</h2></div><span className="nutrition-index">2–3 MIN / LESSON</span></div>
      <p className="nutrition-video-intro">خطة دروس مرئية قصيرة تغطي موضوعات الصفحة، مع فيديو مستقل لكل عنصر غذائي ووصفة. مدة كل فيديو من دقيقتين إلى ثلاث دقائق. لن نعرض فيديو غير متاح أو رابطًا وهميًا؛ تُفعّل المشاهدة عند إضافة ملف الفيديو المعتمد.</p>
      <div className="nutrition-video-tools">
        <label><span>⌕</span><input value={videoSearch} onChange={e=>setVideoSearch(e.target.value)} placeholder="ابحث عن درس أو طعام أو وصفة..." aria-label="ابحث في دروس الفيديو"/></label>
        <div role="group" aria-label="تصفية دروس الفيديو">{["الكل","أساسيات التغذية","التدريب والمباريات","الترطيب","الناشئون والأسرة","سلامة الطعام","موسوعة الطعام","مطبخ اللاعب"].map(group=><button type="button" key={group} aria-pressed={videoGroup===group} className={videoGroup===group?"active":""} onClick={()=>setVideoGroup(group)}>{group}</button>)}</div>
      </div>
      {(() => {
        const foodVideos = foods.map(food=>({id:"food-"+food.name,group:"موسوعة الطعام",title:"تعرف على "+food.name,duration:"2:00–2:30",summary:food.summary+" "+food.uses,points:["تعريف مبسط وفوائد عامة.","طرق إدخاله في وجبات متنوعة.","تنبيه الحساسية: "+food.allergy],narration:`أهلًا بك في موسوعة الطعام من LIORVEN FOOTBALL NUTRITION. موضوعنا اليوم هو ${food.name}. ${food.summary} وهذا يعني أن هذا الطعام يمكن أن يكون جزءًا من وجبة متنوعة، لكنه ليس طعامًا سحريًا ولا يغني عن بقية المجموعات الغذائية. ${food.uses} عند إعداد الوجبة، فكّر في التنوع واجمع الطعام مع مكونات أخرى مناسبة لاحتياجاتك وتفضيلاتك. تذكّر أن طريقة التحضير والإضافات قد تغيّر طبيعة الوجبة، لذلك اقرأ الملصق الغذائي للمنتجات الجاهزة عند الحاجة. وبالنسبة للسلامة، ${food.allergy} إذا كانت لديك حساسية معروفة، فلا تجرب الطعام أو أي منتج قد يحتوي عليه، واطلب إرشاد مختص مؤهل. هذه معلومات تعليمية عامة وليست خطة شخصية أو توصية علاجية. شكرًا لمتابعتك، ونلتقي في درس جديد.`,scenes:["افتتاحية باسم الطعام مع شعار LIORVEN.","لقطة قريبة للطعام بشكله الطبيعي ومكوناته.","عرض الفائدة العامة والاستخدامات في وجبة متوازنة.","إظهار تنبيه الحساسية وقراءة الملصق.","خاتمة تعليمية قصيرة وشعار المنصة."]}));
        const recipeVideos = recipes.map(recipe=>({id:"recipe-"+recipe.name,group:"مطبخ اللاعب",title:"طريقة تحضير "+recipe.name,duration:"2:30–3:00",summary:recipe.note,points:["المكونات: "+recipe.ingredients.join("، "),"خطوات التحضير: "+recipe.steps.join(" "),"بدائل وتنبيهات: "+recipe.alternatives.join("، ")+ " — "+recipe.allergens],narration:`مرحبًا بك في مطبخ لاعب LIORVEN. في هذا الفيديو نحضّر ${recipe.name} بطريقة منزلية واضحة. ${recipe.note} قبل أن نبدأ، جهّز المكونات التالية: ${recipe.ingredients.join("، ")}. اغسل يديك ونظّف سطح العمل والأدوات، وافصل المكونات النيئة عن الطعام الجاهز للأكل. الآن اتبع خطوات التحضير بهدوء: ${recipe.steps.join(" ثم ")}. تأكد من طهي المكونات التي تحتاج إلى طهي جيدًا، وقدّم الوجبة بأدوات نظيفة. إذا لم يتوفر أحد المكونات، يمكن التفكير في البدائل التالية بحسب التوفر والتحمل الشخصي: ${recipe.alternatives.join("، ")}. تنبيه مهم قبل التقديم: ${recipe.allergens} راجع الملصقات وتجنب أي مكوّن يسبب حساسية معروفة. هذه وصفة تعليمية عامة؛ يمكن تعديل المكونات حسب الذوق والتوفر، لكنها ليست خطة غذائية شخصية أو علاجية. استمتع بالتحضير، وكُل بتنوع ووعي.`,scenes:["افتتاحية للوصفة والطبق النهائي.","عرض المكونات كلٌّ على حدة مع أسمائها.","تصوير خطوات التحضير من زاوية علوية ولقطات قريبة.","عرض البدائل وتنبيه الحساسية وسلامة الطعام.","لقطة التقديم النهائي مع عبارة Eat Smart. Play Strong."]}));
        const allLessons = [...videoLessons,...foodVideos,...recipeVideos].map(lesson=>({
          ...lesson,
          narration: lesson.narration || `أهلًا بك في أكاديمية ليورڤن للتغذية الكروية. في هذا الدرس نتعرف على ${lesson.title.replace(/^تعرف على /,"")} بصورة مبسطة وعملية. ${lesson.summary} ${lesson.points.join(" ")} تذكّر أن هذا المحتوى للتثقيف العام، وأن احتياجات اللاعبين تختلف باختلاف العمر والنشاط والحالة الصحية. عند وجود حساسية أو حالة صحية خاصة، ارجع إلى مختص مؤهل. جرّب تطبيق الفكرة المناسبة لك ضمن وجبات متنوعة ومألوفة، وشارك الأسرة في اختيار الطعام وتحضيره. شكرًا لمتابعتك، ونلتقي في درس جديد من LIORVEN FOOTBALL NUTRITION.`,
          scenes: lesson.scenes || ["افتتاحية بعنوان الدرس وشعار LIORVEN.","لقطات توضيحية للمكونات أو النشاط المرتبط بالموضوع.","عرض النقاط التعليمية الأساسية على الشاشة.","خاتمة مختصرة مع تنبيه السلامة."]
        }));
        const filtered = allLessons.filter(lesson=>(videoGroup==="الكل"||lesson.group===videoGroup)&&(lesson.title.includes(videoSearch.trim())||lesson.summary.includes(videoSearch.trim())));
        return <><p className="nutrition-video-count" role="status" aria-live="polite">عدد الدروس: {filtered.length} من {allLessons.length}</p><div className="nutrition-video-grid">{filtered.map((lesson,index)=><article className="nutrition-video-card" key={lesson.id}><div className="nutrition-video-thumb"><span className="nutrition-video-play"><Play size={19}/></span><small>{lesson.duration}</small><b>{String(index+1).padStart(2,"0")}</b></div><div className="nutrition-video-card-copy"><small>{lesson.group}</small><h3>{lesson.title}</h3><p>{lesson.summary}</p><button type="button" onClick={()=>setSelectedVideo(selectedVideo?.id===lesson.id?null:lesson)} aria-expanded={selectedVideo?.id===lesson.id}>عرض محتوى الدرس <ChevronLeft size={15}/></button></div></article>)}</div>{filtered.length===0&&<p className="nutrition-video-empty">لا توجد دروس مطابقة. جرّب كلمة بحث أخرى.</p>}{selectedVideo&&<div className="nutrition-video-detail" aria-live="polite"><div><span className="nutrition-kicker">LESSON PLAN · {selectedVideo.duration}</span><h3>{selectedVideo.title}</h3><p>{selectedVideo.summary}</p><ul>{selectedVideo.points.map(point=><li key={point}>{point}</li>)}</ul><h4>مسودة التعليق الصوتي</h4><p className="nutrition-video-narration">{selectedVideo.narration}</p><h4>المشاهد المقترحة</h4><ol className="nutrition-video-scenes">{selectedVideo.scenes.map(scene=><li key={scene}>{scene}</li>)}</ol><p className="nutrition-video-status"><Play size={15}/> محتوى الدرس جاهز للتسجيل والإنتاج؛ ملف الفيديو لم يُرفع بعد.</p></div><button type="button" onClick={()=>setSelectedVideo(null)} aria-label="إغلاق محتوى الدرس">إغلاق ×</button></div>}</>;
      })()}
    </section>

    <section className="nutrition-food-library" id="nutrition-food-library">
      <div className="nutrition-section-head"><div><span className="nutrition-kicker">FOOTBALL FOOD LIBRARY</span><h2>اعرف طعامك.. واختر بوعي</h2></div><span className="nutrition-index">FOOD / {foods.length}</span></div>
      <p className="nutrition-food-intro">موسوعة تعليمية مبسطة عن الأطعمة ومكوناتها واستخداماتها. المعلومات عامة ولا تحدد حصة أو خطة تناسب كل لاعب.</p>
      <div className="nutrition-food-tools"><label className="nutrition-food-search"><span>⌕</span><input value={foodSearch} onChange={e=>setFoodSearch(e.target.value)} placeholder="ابحث عن طعام..." aria-label="ابحث عن طعام"/></label><div className="nutrition-food-filters" aria-label="تصنيف الطعام">{foodCategories.map(cat=><button type="button" key={cat} aria-pressed={foodCategory===cat} onClick={()=>setFoodCategory(cat)} className={foodCategory===cat?"active":""}>{cat}</button>)}</div></div>
      <p className="nutrition-results-count" role="status" aria-live="polite">عدد النتائج: {filteredFoods.length}</p><div className="nutrition-food-grid">{filteredFoods.map(food=><button type="button" key={food.name} className={selectedFood?.name===food.name?"nutrition-food-card active":"nutrition-food-card"} onClick={()=>setSelectedFood(selectedFood?.name===food.name?null:food)}><span>{food.category}</span><b>{food.name}</b><small>{food.summary}</small><em>اعرف المزيد <ChevronLeft size={14}/></em></button>)}</div>
      {filteredFoods.length===0&&<p className="nutrition-food-empty">لا توجد نتيجة مطابقة. جرّب اسمًا أو تصنيفًا آخر.</p>}
      {selectedFood&&<div className="nutrition-food-detail" aria-live="polite"><div><span className="nutrition-kicker">FOOD NOTES</span><h3>{selectedFood.name}</h3></div><p><b>كيف يمكن استخدامه؟</b> {selectedFood.uses}</p><p><b>تنبيه الحساسية:</b> {selectedFood.allergy}</p><button type="button" onClick={()=>setSelectedFood(null)}>إغلاق التفاصيل ×</button></div>}
    </section>

    <section className="nutrition-training-guide" id="nutrition-training-guide">
      <div className="nutrition-section-head"><div><span className="nutrition-kicker">FUEL YOUR FOOTBALL</span><h2>غذاؤك خلال يوم الملعب</h2></div><span className="nutrition-index">BEFORE / DURING / AFTER</span></div>
      <p className="nutrition-training-intro">مبادئ عامة تساعد اللاعب على فهم توقيت الطعام والسوائل. اختر المرحلة لعرض أفكار تعليمية، وليست وصفة أو خطة شخصية.</p>
      <div className="nutrition-training-tabs" role="tablist" aria-label="مراحل يوم الملعب">{trainingStages.map(stage=><button type="button" key={stage.id} role="tab" aria-selected={activeTrainingStage===stage.id} className={activeTrainingStage===stage.id?"active":""} onClick={()=>setActiveTrainingStage(stage.id)}><small>{stage.number}</small><b>{stage.title}</b><span>{stage.subtitle}</span></button>)}</div>
      {trainingStages.filter(stage=>stage.id===activeTrainingStage).map(stage=><div className="nutrition-training-panel" key={stage.id} role="tabpanel">
        <div className="nutrition-training-panel-heading"><span>{stage.number} / MATCH DAY GUIDE</span><h3>{stage.title}</h3><p>{stage.summary}</p></div>
        <div className="nutrition-training-ideas"><h4>أفكار من أطعمة متاحة</h4><ul>{stage.ideas.map(idea=><li key={idea}>{idea}</li>)}</ul></div>
        {stage.recipeNames.length>0&&<div className="nutrition-training-recipes"><h4>وصفات من مطبخ اللاعب</h4><div>{stage.recipeNames.map(name=>{const recipe=recipes.find(item=>item.name===name);return recipe?<button type="button" key={name} onClick={()=>setSelectedRecipe(recipe)}>{name}<ChevronLeft size={14}/></button>:null;})}</div></div>}
        {stage.id==="during"&&<a className="nutrition-training-hydration-link" href="#nutrition-hydration">افتح دليل الترطيب <ArrowLeft size={15}/></a>}
        <div className="nutrition-training-tip"><ShieldCheck size={18}/><p>{stage.tip}</p></div>
      </div>)}
      <p className="nutrition-training-note">تختلف الاحتياجات حسب العمر والحالة الصحية والطقس والجهد ومدة النشاط. حالات الحساسية أو الأمراض أو الأعراض غير المعتادة تحتاج إلى توجيه مختص مؤهل.</p>
    </section>

    <section className="nutrition-hydration" id="nutrition-hydration">
      <div className="nutrition-section-head"><div><span className="nutrition-kicker">HYDRATION HUB</span><h2>الترطيب.. أساس الأداء الآمن</h2></div><span className="nutrition-index">WATER / RECOVERY</span></div>
      <p className="nutrition-hydration-intro">تعلم ملاحظة احتياجات جسمك والتعامل مع السوائل بوعي. لا توجد كمية واحدة تناسب كل لاعب أو كل يوم.</p>
      <div className="nutrition-hydration-grid">
        <article className="nutrition-hydration-card"><span className="nutrition-hydration-number">01</span><Droplets size={25}/><h3>اجعل الماء متاحًا</h3><p>اشرب بصورة منتظمة خلال اليوم، واجعل الماء قريبًا قبل التدريب وبعده وأثناء فترات الراحة.</p><small>الانتظام أفضل من شرب كمية كبيرة دفعة واحدة.</small></article>
        <article className="nutrition-hydration-card"><span className="nutrition-hydration-number">02</span><Activity size={25}/><h3>انتبه لإشارات جسمك</h3><p>العطش وجفاف الفم وقلة التبول أو تغير لونه قد تكون إشارات تستحق الانتباه، لكنها لا تكفي وحدها لتشخيص الجفاف.</p><small>راقب حالتك ولا تعتمد على علامة واحدة.</small></article>
        <article className="nutrition-hydration-card"><span className="nutrition-hydration-number">03</span><Flame size={25}/><h3>الحرارة تغيّر الاحتياج</h3><p>في الجو الحار، خفف شدة النشاط عند الحاجة، واستفد من الظل وفترات الراحة ومكان جيد التهوية.</p><small>تدرّج في التعود على التدريب في الحر.</small></article>
      </div>
      <div className="nutrition-hydration-safety"><ShieldCheck size={19}/><p><b>سلامتك أولًا:</b> استخدم ماءً آمنًا ونظيفًا. لا تفرض على نفسك شرب كميات ضخمة بسرعة، ولا تستخدم أملاحًا أو مكملات دون حاجة واضحة وتوجيه مختص. عند حدوث ارتباك أو إغماء أو تدهور شديد أو أعراض مقلقة، أوقف النشاط واطلب مساعدة طبية عاجلة.</p></div>
      <p className="nutrition-hydration-note">تختلف احتياجات السوائل حسب العمر والطقس ومدة النشاط وشدته والحالة الصحية. الناشئون يحتاجون إشراف الأسرة والمدرب على إتاحة الماء والراحة، وأي حالة صحية خاصة تُناقش مع مختص مؤهل.</p>
    </section>

    <section className="nutrition-kitchen" id="nutrition-kitchen">
      <div className="nutrition-kitchen-image"><img src="https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1400&q=90" alt="تحضير وجبة صحية" loading="lazy" decoding="async"/><span className="nutrition-image-caption"><ChefHat size={17}/> LIORVEN FOOTBALL KITCHEN</span></div>
      <div className="nutrition-kitchen-copy"><span className="nutrition-kicker">COOK · LEARN · PERFORM</span><h2>من المطبخ<br/><em>إلى أرض الملعب.</em></h2><p>وصفات سهلة بالفيديو، ومكونات واضحة، وخطوات تحضير عملية. نعرض بدائل محلية واقتصادية، مع توضيح مسببات الحساسية والمعلومات الغذائية التقريبية عند توفرها.</p><a href="#nutrition-recipes" className="nutrition-text-link">استكشف الوصفات <ArrowLeft size={17}/></a><div className="nutrition-kitchen-stats"><div><b>01</b><span>مكونات واضحة</span></div><div><b>02</b><span>خطوات مصوّرة</span></div><div><b>03</b><span>بدائل محلية</span></div></div></div>
    </section>

    <section className="nutrition-recipes" id="nutrition-recipes">
      <div className="nutrition-section-head"><div><span className="nutrition-kicker">FROM OUR KITCHEN</span><h2>أفكار تبدأ منها</h2></div><button className="nutrition-view-all" onClick={()=>setShowAll(v=>!v)}>{showAll?"عرض أقل":"عرض كل الأفكار"} <ArrowLeft size={16}/></button></div>
      <div className="nutrition-food-tools"><label className="nutrition-food-search"><span>⌕</span><input value={recipeSearch} onChange={e=>setRecipeSearch(e.target.value)} placeholder="ابحث باسم الوصفة أو مكوناتها..." aria-label="ابحث في الوصفات"/></label><div className="nutrition-food-filters" aria-label="تصنيف الوصفات">{recipeTypes.map(type=><button type="button" key={type} aria-pressed={recipeType===type} onClick={()=>setRecipeType(type)} className={recipeType===type?"active":""}>{type}</button>)}</div></div>
      <p className="nutrition-results-count" role="status" aria-live="polite">عدد الوصفات: {filteredRecipes.length}</p><div className="nutrition-recipe-grid">{visibleRecipes.map((r,i)=><article className="nutrition-recipe" key={r.name}><div className="nutrition-recipe-image"><img src={r.image} alt={r.name} loading="lazy" decoding="async"/><span><Play size={13}/> وصفة تعليمية</span></div><div className="nutrition-recipe-body"><small>{r.type}</small><h3>{r.name}</h3><p>{r.note}</p><div><span><Clock3 size={14}/> {r.time}</span><button type="button" className="nutrition-recipe-open" onClick={()=>setSelectedRecipe(selectedRecipe?.name===r.name?null:r)}>عرض الوصفة <ChevronLeft size={14}/></button></div></div></article>)}</div>
      {visibleRecipes.length===0&&<p className="nutrition-food-empty">لا توجد وصفة مطابقة. جرّب مكونًا أو تصنيفًا آخر.</p>}
      {selectedRecipe&&<div className="nutrition-recipe-detail" aria-live="polite"><div className="nutrition-recipe-detail-head"><div><span className="nutrition-kicker">RECIPE GUIDE</span><h3>{selectedRecipe.name}</h3></div><button type="button" onClick={()=>setSelectedRecipe(null)} aria-label="إغلاق تفاصيل الوصفة">إغلاق ×</button></div><div className="nutrition-recipe-detail-grid"><div><h4>المكونات</h4><ul>{selectedRecipe.ingredients.map(x=><li key={x}>{x}</li>)}</ul></div><div><h4>طريقة التحضير</h4><ol>{selectedRecipe.steps.map(x=><li key={x}>{x}</li>)}</ol></div><div><h4>بدائل مرنة</h4><ul>{selectedRecipe.alternatives.map(x=><li key={x}>{x}</li>)}</ul></div></div><p className="nutrition-recipe-allergen"><ShieldCheck size={16}/> تنبيه الحساسية: {selectedRecipe.allergens}</p><p className="nutrition-recipe-disclaimer">هذه وصفة تعليمية عامة؛ الكميات والملاءمة تختلف حسب العمر والاحتياجات والحالة الصحية. لا تُستخدم كخطة غذائية شخصية.</p></div>}
    </section>

    <section className="nutrition-youth">
      <div className="nutrition-youth-copy"><span className="nutrition-kicker">GROW WELL · PLAY WELL</span><h2>كل مرحلة عمرية<br/><em>لها احتياجاتها.</em></h2><p>محتوى توعوي للاعب والوالدين، يركز على النمو والتنوع الغذائي والطاقة الكافية للتعلم والتدريب. لا توجد حميات تلقائية لإنقاص الوزن للناشئين.</p><div className="nutrition-age-pills">{["6–9 سنوات","10–12 سنة","13–15 سنة","16–18 سنة","فوق 18"].map(x=><button type="button" key={x} aria-pressed={ageGroup===x} onClick={()=>setAgeGroup(x)} className={ageGroup===x?"selected":""}>{x}</button>)}</div><div className="nutrition-youth-guide" aria-live="polite"><div><span>المسار المختار · {ageGroup}</span><h3>{youthGuides[ageGroup].title}</h3><p>{youthGuides[ageGroup].text}</p></div><div className="nutrition-youth-family"><Users size={18}/><p><b>دور الأسرة:</b> {youthGuides[ageGroup].family}</p></div></div></div>
      <div className="nutrition-youth-art"><img src="https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=1100&q=85" alt="لاعبو كرة قدم ناشئون في التدريب" loading="lazy" decoding="async"/><div className="nutrition-youth-overlay"><span>LIORVEN</span><b>YOUTH<br/>NUTRITION</b><small>GROW WITH CONFIDENCE</small></div></div>
    </section>

    <section className="nutrition-food-safety" id="nutrition-food-safety">
      <div className="nutrition-section-head"><div><span className="nutrition-kicker">SAFE FOOD · SAFE PLAYER</span><h2>سلامة الطعام من أول خطوة.</h2></div></div>
      <p className="nutrition-food-safety-intro">إرشادات أساسية للأسرة واللاعب عند شراء الطعام وتحضيره وحفظه. اتبع دائمًا تعليمات العبوة، وتخلّص من الطعام إذا شككت في سلامته.</p>
      <div className="nutrition-food-safety-grid">
        <article><span>01</span><h3>نظافة اليدين والأدوات</h3><p>اغسل اليدين قبل إعداد الطعام وبعد لمس اللحوم النيئة، ونظّف الأسطح والأدوات، واغسل الخضروات والفاكهة بماء آمن.</p></article>
        <article><span>02</span><h3>افصل النيء عن المطهو</h3><p>استخدم ألواحًا وأدوات منفصلة للحوم والدواجن النيئة، ولا تضع الطعام المطهو في طبق لامس النيء قبل غسله.</p></article>
        <article><span>03</span><h3>اطهُ واحفظ بأمان</h3><p>اطهُ اللحوم والدواجن والبيض جيدًا. احفظ الأطعمة سريعة التلف مبردة، ولا تتركها خارج التبريد مدة طويلة، وأعد تسخين المتبقي جيدًا.</p></article>
        <article><span>04</span><h3>راجع الملصق والحساسية</h3><p>اقرأ مكونات المنتجات وتواريخ الصلاحية، وانتبه لمسببات الحساسية والتلوث التبادلي، ولا تقدّم طعامًا يحتوي على مكوّن معروف بحساسية اللاعب تجاهه.</p></article>
      </div>
      <div className="nutrition-food-safety-reminder"><ShieldCheck size={19}/><p><b>قاعدة مهمة:</b> عند الشك في طريقة الحفظ أو الرائحة أو المظهر، لا تتذوق الطعام لاختبار سلامته؛ تخلّص منه.</p></div>
    </section>

    <section className="nutrition-safety"><div className="nutrition-safety-icon"><ShieldCheck size={25}/></div><div><span className="nutrition-kicker">OUR COMMITMENT</span><h2>سلامة اللاعب قبل أي توصية.</h2><p>المساعد الذكي للتثقيف العام فقط؛ لا يشخّص ولا يصف علاجًا أو مكملات. الخطط الفردية والحالات الصحية تُراجع مع مختص مؤهل، وتظل بيانات الصحة والحساسية خاصة.</p></div><div className="nutrition-safety-seal">PLAYER<br/><b>FIRST</b></div></section>
    <footer className="nutrition-footer"><span>LIORVEN <b>FOOTBALL NUTRITION</b></span><span>EAT SMART. PLAY STRONG.</span></footer>
  </div>;
}

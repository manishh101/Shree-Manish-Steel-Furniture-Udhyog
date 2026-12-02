const product={_id:'p1',name:'Steel storage cabinet',category:'Storage',categoryId:'c1',description:'Durable powder-coated storage.',image:'/images/home-page-1.png',images:[],featured:true};
const category={_id:'c1',name:'Storage',description:'Everyday storage solutions',subcategories:[{_id:'s1',name:'Cabinets',categoryId:'c1'}]};
const inquiry={_id:'i1',name:'Review Customer',email:'review@example.com',phone:'9800000000',message:'Please share a quote for a steel cabinet.',status:'read',category:'product',createdAt:'2026-11-17T06:00:00Z'};
const order={_id:'o1',name:'Review Customer',email:'review@example.com',phone:'9800000000',address:'Biratnagar',productType:'steel',requirements:'A cabinet with adjustable shelves.',status:'new',createdAt:'2026-11-17T06:00:00Z'};
const vitals={good:90,needsImprovement:8,poor:2,lcp:2.1,fid:50,cls:0.03};
const fixtures={
 '/api/products':{products:[product],totalProducts:1,totalPages:1,currentPage:1},'/api/products/p1':product,
 '/api/categories':[category],'/api/subcategories':category.subcategories,
 '/api/inquiries':{inquiries:[inquiry],totalInquiries:1,totalPages:1,currentPage:1},'/api/inquiries/i1':inquiry,
 '/api/custom-orders':{orders:[order],totalPages:1},'/api/custom-orders/o1':order,
 '/api/homepage':{success:true,data:{heroTitle:'Furniture built for everyday life',heroSubtitle:'Manish Steel',heroDescription:'Quality steel furniture in Biratnagar.'}},
 '/api/about':{success:true,data:{heroTitle:'Built on craftsmanship',storyTitle:'Our story',storyContent:['Quality furniture, made with care.']}},
 '/api/faq':{success:true,data:[{_id:'f1',question:'Do you deliver?',answer:'Delivery is available in Biratnagar.',category:'delivery'}]},
 '/api/services':{success:true,services:[{_id:'service1',title:'Custom fabrication',description:'Furniture made to your requirements.',isActive:true,order:1}]},
 '/api/settings':{success:true,settings:{businessName:'Manish Steel Furniture',tagline:'Quality furniture for every space',phone:'9800000000',phones:['9800000000'],email:'review@example.com',address:'Biratnagar, Nepal',social:{}}},
 '/api/blogs':{success:true,pagination:{page:1,limit:20,total:1,pages:1},blogs:[{_id:'b1',title:'Choosing the right storage',slug:'choosing-storage',excerpt:'Practical ideas for your workspace.',content:'<p>A useful guide.</p>',status:'draft',tags:[],readTime:3,createdAt:'2026-11-17T06:00:00Z'}],totalPages:1,totalBlogs:1},
 '/api/gallery/sections':{sections:[{_id:'g1',name:'Workshop',description:'Our latest work',images:[],featured:true,order:0}]},'/api/gallery/config':{title:'Our work'},
 '/api/admin/seo-metrics':{summary:{totalClicks:230,totalImpressions:4300,averageCTR:'5.3',averagePosition:'8.2',trends:{clicks:5,impressions:8,position:-2}},dailyData:[],topKeywords:[{keyword:'steel furniture',clicks:20,impressions:500,ctr:4,position:6}],topPages:[{url:'/products',clicks:20,impressions:500,ctr:4,position:6}],indexCoverage:{valid:80,validWithWarnings:1,error:0,excluded:3,total:84},coreWebVitals:{mobile:vitals,desktop:vitals},lastUpdated:'2026-11-17T06:00:00Z'},
};

module.exports = fixtures;

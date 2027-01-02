var Xh=Object.defineProperty;var qh=(i,e,t)=>e in i?Xh(i,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):i[e]=t;var He=(i,e,t)=>qh(i,typeof e!="symbol"?e+"":e,t);(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const o of r.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&n(o)}).observe(document,{childList:!0,subtree:!0});function t(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(s){if(s.ep)return;s.ep=!0;const r=t(s);fetch(s.href,r)}})();const Ke={playerCruise:34,accel:20,nitroSpeed:47,brakeSpeed:7,offRoadSpeed:15,steerRate:1.55,steerResponse:7,nitroRegen:.09,policeCruise:31,policeChaseEdge:[-.3,-.1,.1,.2,.35],coneRange:150,coneHalfAngle:.62,eyeFillSec:1.1,eyeDrainSec:2.2,bustFillSec:3.2,bustDrainSec:4,bustRange:34,loseSightSec:2,searchSec:9,sirenRadius:230,introZoomSec:2,cameraHeight:4.9,cameraBack:9.3,cameraAhead:22},Yh={minX:-380.9,minY:-454.6,maxX:402.9,maxY:448.8},$h=[{id:0,x:-108.5,y:448.8,label:"Pike Street & 5th Avenue"},{id:1,x:135,y:447,label:"7th Avenue & Union Street"},{id:2,x:-186.7,y:410.6,label:"Pike Street & 4th Avenue"},{id:3,x:51.9,y:403.2,label:"Union Street & 6th Avenue"},{id:4,x:-267.9,y:360.9,label:"Pike Street & 3rd Avenue"},{id:5,x:-31,y:352.1,label:"Union Street & 5th Avenue"},{id:6,x:-351.4,y:308.3,label:"2nd Avenue & Pike Street"},{id:7,x:-116.7,y:299.2,label:"4th Avenue & Union Street"},{id:8,x:121.2,y:293.3,label:"6th Avenue & University Street"},{id:9,x:-198.2,y:249.3,label:"3rd Avenue & Union Street"},{id:10,x:36.3,y:242.2,label:"University Street & 5th Avenue"},{id:11,x:167.6,y:216.1,label:"6th Avenue & Seneca Street"},{id:12,x:-282.2,y:197.8,label:"2nd Avenue & Union Street"},{id:13,x:-47.9,y:189.6,label:"4th Avenue & University Street"},{id:14,x:301.5,y:188.2,label:"Spring Street & 7th Avenue"},{id:15,x:84.6,y:163.9,label:"Seneca Street & 5th Avenue"},{id:16,x:-129.7,y:139.5,label:"3rd Avenue & University Street"},{id:17,x:217.2,y:137.2,label:"6th Avenue & Spring Street"},{id:18,x:-380.9,y:136.6,label:"1st Avenue & Union Street"},{id:19,x:1.2,y:111.4,label:"4th Avenue & Seneca Street"},{id:20,x:349,y:109.1,label:"7th Avenue & Madison Street"},{id:21,x:-213.6,y:88.2,label:"University Street & 2nd Avenue"},{id:22,x:133.3,y:84.7,label:"Spring Street & 5th Avenue"},{id:23,x:-80.4,y:60.2,label:"3rd Avenue & Seneca Street"},{id:24,x:265.4,y:57.4,label:"6th Avenue & Madison Street"},{id:25,x:-295.9,y:37.4,label:"1st Avenue & University Street"},{id:26,x:50.3,y:33.3,label:"Spring Street & 4th Avenue"},{id:27,x:-164.2,y:9.1,label:"Seneca Street & 2nd Avenue"},{id:28,x:182.4,y:4.9,label:"5th Avenue & Madison Street"},{id:29,x:-32.7,y:-18.2,label:"Spring Street & 3rd Avenue"},{id:30,x:305.7,y:-27.7,label:"6th Avenue & Marion Street"},{id:31,x:-247,y:-41.9,label:"1st Avenue & Seneca Street"},{id:32,x:100.4,y:-45.7,label:"4th Avenue & Madison Street"},{id:33,x:-115.4,y:-69.3,label:"Spring Street & 2nd Avenue"},{id:34,x:230.6,y:-73.8,label:"5th Avenue & Marion Street"},{id:35,x:16.8,y:-96.2,label:"3rd Avenue & Madison Street"},{id:36,x:369.9,y:-98.2,label:"6th Avenue & Columbia Street"},{id:37,x:-198.5,y:-120.8,label:"1st Avenue & Spring Street"},{id:38,x:148.5,y:-125.5,label:"4th Avenue & Marion Street"},{id:39,x:-66.1,y:-148.4,label:"2nd Avenue & Madison Street"},{id:40,x:279.4,y:-153.2,label:"Columbia Street & 5th Avenue"},{id:41,x:402.9,y:-167,label:"6th Avenue & Cherry Street"},{id:42,x:65.1,y:-175.8,label:"3rd Avenue & Marion Street"},{id:43,x:-149.9,y:-199.8,label:"1st Avenue & Madison Street"},{id:44,x:198.2,y:-202.1,label:"Columbia Street & 4th Avenue"},{id:45,x:-343.7,y:-208.4,label:"Spring Street & Alaskan Way"},{id:46,x:-18.2,y:-229.6,label:"2nd Avenue & Marion Street"},{id:47,x:329.7,y:-233.1,label:"5th Avenue & Cherry Street"},{id:48,x:115.1,y:-254.9,label:"Columbia Street & 3rd Avenue"},{id:49,x:-102.5,y:-278.6,label:"1st Avenue & Marion Street"},{id:50,x:249.6,y:-282.1,label:"4th Avenue & Cherry Street"},{id:51,x:-294.8,y:-288.9,label:"Alaskan Way & Madison Street"},{id:52,x:387,y:-305.5,label:"5th Avenue & James Street"},{id:53,x:29.3,y:-306.2,label:"Columbia Street & 2nd Avenue"},{id:54,x:163.8,y:-333.6,label:"3rd Avenue & Cherry Street"},{id:55,x:-52.6,y:-356.6,label:"Columbia Street & 1st Avenue"},{id:56,x:297.5,y:-360,label:"James Street & 4th Avenue"},{id:57,x:-265,y:-361.5,label:"Alaskan Way & Marion Street"},{id:58,x:80.5,y:-383.7,label:"2nd Avenue & Cherry Street"},{id:59,x:212.4,y:-412.2,label:"James Street & 3rd Avenue"},{id:60,x:.5,y:-441.9,label:"1st Avenue & Cherry Street"},{id:61,x:-190.7,y:-448.7,label:"Columbia Street & Alaskan Way"},{id:62,x:131,y:-454.6,label:"2nd Avenue & James Street"}],Jh=[{from:2,to:0,street:"Pike Street",roadClass:"secondary",oneway:!0},{from:5,to:0,street:"5th Avenue",roadClass:"secondary",oneway:!1},{from:3,to:1,street:"Union Street",roadClass:"tertiary",oneway:!1},{from:8,to:1,street:"7th Avenue",roadClass:"secondary",oneway:!1},{from:4,to:2,street:"Pike Street",roadClass:"secondary",oneway:!0},{from:2,to:7,street:"4th Avenue",roadClass:"primary",oneway:!1},{from:3,to:5,street:"Union Street",roadClass:"tertiary",oneway:!0},{from:8,to:3,street:"6th Avenue",roadClass:"secondary",oneway:!0},{from:6,to:4,street:"Pike Street",roadClass:"secondary",oneway:!0},{from:4,to:9,street:"3rd Avenue",roadClass:"secondary",oneway:!1},{from:7,to:5,street:"Union Street",roadClass:"tertiary",oneway:!1},{from:5,to:10,street:"5th Avenue",roadClass:"secondary",oneway:!0},{from:6,to:12,street:"2nd Avenue",roadClass:"primary",oneway:!0},{from:9,to:7,street:"Union Street",roadClass:"tertiary",oneway:!1},{from:7,to:13,street:"4th Avenue",roadClass:"primary",oneway:!1},{from:8,to:10,street:"University Street",roadClass:"tertiary",oneway:!1},{from:11,to:8,street:"6th Avenue",roadClass:"secondary",oneway:!0},{from:12,to:9,street:"Union Street",roadClass:"tertiary",oneway:!1},{from:9,to:16,street:"3rd Avenue",roadClass:"secondary",oneway:!1},{from:13,to:10,street:"University Street",roadClass:"tertiary",oneway:!0},{from:15,to:10,street:"5th Avenue",roadClass:"secondary",oneway:!1},{from:11,to:15,street:"Seneca Street",roadClass:"tertiary",oneway:!0},{from:11,to:17,street:"6th Avenue",roadClass:"secondary",oneway:!1},{from:12,to:18,street:"Union Street",roadClass:"tertiary",oneway:!1},{from:21,to:12,street:"2nd Avenue",roadClass:"primary",oneway:!1},{from:16,to:13,street:"University Street",roadClass:"tertiary",oneway:!0},{from:19,to:13,street:"4th Avenue",roadClass:"primary",oneway:!0},{from:17,to:14,street:"Spring Street",roadClass:"tertiary",oneway:!0},{from:14,to:20,street:"7th Avenue",roadClass:"tertiary",oneway:!1},{from:19,to:15,street:"Seneca Street",roadClass:"tertiary",oneway:!1},{from:22,to:15,street:"5th Avenue",roadClass:"secondary",oneway:!1},{from:21,to:16,street:"University Street",roadClass:"tertiary",oneway:!0},{from:23,to:16,street:"3rd Avenue",roadClass:"secondary",oneway:!1},{from:17,to:22,street:"Spring Street",roadClass:"tertiary",oneway:!1},{from:17,to:24,street:"6th Avenue",roadClass:"secondary",oneway:!1},{from:25,to:18,street:"1st Avenue",roadClass:"secondary",oneway:!1},{from:23,to:19,street:"Seneca Street",roadClass:"tertiary",oneway:!1},{from:26,to:19,street:"4th Avenue",roadClass:"primary",oneway:!0},{from:24,to:20,street:"Madison Street",roadClass:"primary",oneway:!1},{from:25,to:21,street:"University Street",roadClass:"tertiary",oneway:!0},{from:27,to:21,street:"2nd Avenue",roadClass:"primary",oneway:!1},{from:26,to:22,street:"Spring Street",roadClass:"tertiary",oneway:!0},{from:22,to:28,street:"5th Avenue",roadClass:"secondary",oneway:!0},{from:27,to:23,street:"Seneca Street",roadClass:"tertiary",oneway:!1},{from:29,to:23,street:"3rd Avenue",roadClass:"secondary",oneway:!1},{from:24,to:28,street:"Madison Street",roadClass:"primary",oneway:!0},{from:30,to:24,street:"6th Avenue",roadClass:"secondary",oneway:!0},{from:31,to:25,street:"1st Avenue",roadClass:"secondary",oneway:!1},{from:29,to:26,street:"Spring Street",roadClass:"tertiary",oneway:!0},{from:26,to:32,street:"4th Avenue",roadClass:"primary",oneway:!1},{from:31,to:27,street:"Seneca Street",roadClass:"tertiary",oneway:!1},{from:33,to:27,street:"2nd Avenue",roadClass:"primary",oneway:!1},{from:32,to:28,street:"Madison Street",roadClass:"primary",oneway:!1},{from:28,to:34,street:"5th Avenue",roadClass:"secondary",oneway:!0},{from:33,to:29,street:"Spring Street",roadClass:"tertiary",oneway:!0},{from:29,to:35,street:"3rd Avenue",roadClass:"secondary",oneway:!1},{from:30,to:34,street:"Marion Street",roadClass:"secondary",oneway:!1},{from:36,to:30,street:"6th Avenue",roadClass:"secondary",oneway:!1},{from:31,to:37,street:"1st Avenue",roadClass:"secondary",oneway:!1},{from:35,to:32,street:"Madison Street",roadClass:"primary",oneway:!1},{from:32,to:38,street:"4th Avenue",roadClass:"primary",oneway:!1},{from:37,to:33,street:"Spring Street",roadClass:"tertiary",oneway:!0},{from:33,to:39,street:"2nd Avenue",roadClass:"primary",oneway:!0},{from:38,to:34,street:"Marion Street",roadClass:"secondary",oneway:!0},{from:40,to:34,street:"5th Avenue",roadClass:"secondary",oneway:!1},{from:39,to:35,street:"Madison Street",roadClass:"primary",oneway:!1},{from:35,to:42,street:"3rd Avenue",roadClass:"secondary",oneway:!1},{from:40,to:36,street:"Columbia Street",roadClass:"tertiary",oneway:!1},{from:36,to:41,street:"6th Avenue",roadClass:"secondary",oneway:!0},{from:37,to:43,street:"1st Avenue",roadClass:"secondary",oneway:!1},{from:37,to:45,street:"Spring Street",roadClass:"tertiary",oneway:!1},{from:42,to:38,street:"Marion Street",roadClass:"primary",oneway:!0},{from:44,to:38,street:"4th Avenue",roadClass:"primary",oneway:!0},{from:43,to:39,street:"Madison Street",roadClass:"primary",oneway:!1},{from:39,to:46,street:"2nd Avenue",roadClass:"primary",oneway:!0},{from:44,to:40,street:"Columbia Street",roadClass:"tertiary",oneway:!1},{from:40,to:47,street:"5th Avenue",roadClass:"secondary",oneway:!0},{from:47,to:41,street:"Cherry Street",roadClass:"tertiary",oneway:!0},{from:46,to:42,street:"Marion Street",roadClass:"primary",oneway:!0},{from:48,to:42,street:"3rd Avenue",roadClass:"secondary",oneway:!1},{from:49,to:43,street:"1st Avenue",roadClass:"secondary",oneway:!1},{from:43,to:51,street:"Madison Street",roadClass:"primary",oneway:!0},{from:48,to:44,street:"Columbia Street",roadClass:"tertiary",oneway:!1},{from:44,to:50,street:"4th Avenue",roadClass:"primary",oneway:!1},{from:45,to:51,street:"Alaskan Way",roadClass:"primary",oneway:!1},{from:49,to:46,street:"Marion Street",roadClass:"primary",oneway:!0},{from:53,to:46,street:"2nd Avenue",roadClass:"primary",oneway:!1},{from:50,to:47,street:"Cherry Street",roadClass:"tertiary",oneway:!0},{from:47,to:52,street:"5th Avenue",roadClass:"secondary",oneway:!0},{from:53,to:48,street:"Columbia Street",roadClass:"tertiary",oneway:!1},{from:48,to:54,street:"3rd Avenue",roadClass:"secondary",oneway:!1},{from:55,to:49,street:"1st Avenue",roadClass:"secondary",oneway:!1},{from:49,to:57,street:"Marion Street",roadClass:"primary",oneway:!1},{from:50,to:54,street:"Cherry Street",roadClass:"tertiary",oneway:!1},{from:50,to:56,street:"4th Avenue",roadClass:"primary",oneway:!1},{from:51,to:57,street:"Alaskan Way",roadClass:"primary",oneway:!1},{from:56,to:52,street:"James Street",roadClass:"secondary",oneway:!1},{from:55,to:53,street:"Columbia Street",roadClass:"tertiary",oneway:!1},{from:53,to:58,street:"2nd Avenue",roadClass:"primary",oneway:!0},{from:58,to:54,street:"Cherry Street",roadClass:"tertiary",oneway:!0},{from:59,to:54,street:"3rd Avenue",roadClass:"secondary",oneway:!1},{from:55,to:60,street:"1st Avenue",roadClass:"secondary",oneway:!1},{from:55,to:61,street:"Columbia Street",roadClass:"tertiary",oneway:!0},{from:59,to:56,street:"James Street",roadClass:"secondary",oneway:!1},{from:57,to:61,street:"Alaskan Way",roadClass:"primary",oneway:!1},{from:60,to:58,street:"Cherry Street",roadClass:"tertiary",oneway:!0},{from:58,to:62,street:"2nd Avenue",roadClass:"primary",oneway:!0},{from:59,to:62,street:"James Street",roadClass:"secondary",oneway:!1}],Zh=[{id:"level-1",name:"First Slip",policeCount:2,radioDelaySec:null,radioUpdateSec:null,interceptor:!1,startNodeId:0,exitNodeIds:[61],roadblocks:[]},{id:"level-2",name:"Radio Chatter",policeCount:3,radioDelaySec:2,radioUpdateSec:4,interceptor:!1,startNodeId:1,exitNodeIds:[60],roadblocks:[]},{id:"level-3",name:"Interceptor",policeCount:4,radioDelaySec:2,radioUpdateSec:4,interceptor:!0,startNodeId:6,exitNodeIds:[52],roadblocks:[]},{id:"level-4",name:"Two Doors",policeCount:5,radioDelaySec:2,radioUpdateSec:4,interceptor:!0,startNodeId:18,exitNodeIds:[41,52],roadblocks:[]},{id:"level-5",name:"Full Net",policeCount:6,radioDelaySec:1,radioUpdateSec:3,interceptor:!0,startNodeId:3,exitNodeIds:[62,61],roadblocks:[]}],Kh=JSON.parse(`{"buildings":[[[-302,74,-311,87,-334,125,-347,142,-329,158,-319,165,-288,185,-269,154,-251,124,-241,108,-237,97,-272,75,-282,71,-289,70],3],[[-98,299,-79,268,-75,262,-69,253,-45,213,-41,207,-14,224,-39,265,-2,287,-11,301,-33,338,-41,334,-48,329,-60,322,-67,318,-88,305],81],[[-246,208,-217,227,-207,232,-197,222,-150,147,-157,142,-179,129,-188,127,-195,127,-203,126,-206,133,-212,140,-223,157,-234,175,-242,182,-252,176,-264,197],1],[[124,65,72,33,85,3,89,-3,100,-14,117,-23,160,4,169,9,162,20,141,54,136,62],11],[[270,-191,276,-199,285,-203,292,-203,300,-204,316,-228,265,-259,254,-267,248,-258,215,-205,238,-190,261,-176],4],[[22,216,36,227,73,167,57,157,50,156,27,142,23,136,7,127,-30,186,-15,195,0,178,1,185,7,189,14,193,22,198,29,196],12],[[319,-58,351,-98,316,-119,291,-134,287,-126,274,-112,272,-105,256,-80,264,-75,260,-68,280,-56,284,-63,312,-46],0],[[-192,79,-197,87,-136,125,-129,113,-101,69,-114,54,-157,27,-163,36,-153,43,-181,86],4],[[294,-333,299,-325,303,-317,308,-310,297,-301,289,-297,282,-297,274,-298,265,-283,285,-271,328,-245,342,-267,348,-278,366,-306,356,-311,329,-328,316,-312,311,-319,307,-329,305,-336],0],[[368,-195,355,-194,353,-187,353,-179,346,-179,341,-172,335,-176,327,-179,325,-186,334,-188,332,-197,340,-195,345,-200,343,-209,335,-211,304,-168,297,-155,305,-148,314,-143,336,-130,351,-121,362,-114,369,-126,376,-136,375,-190],6],[[-262,17,-260,5,-249,-12,-242,-15,-237,-23,-224,-15,-180,11,-184,17,-218,73,-228,67,-241,59,-233,35],0],[[39,257,29,274,20,289,2,316,-7,332,-18,348,14,368,22,355,4,344,9,337,28,345,34,336,63,288,71,277],6],[[99,-68,107,-80,112,-89,104,-97,98,-103,92,-108,86,-113,101,-143,87,-152,72,-161,51,-127,46,-112,41,-103,69,-82],0],[[-289,422,-261,439,-216,439,-212,432,-201,414,-210,406,-235,391,-260,376,-272,394,-279,407],0],[[52,0,32,-15,50,-33,58,-47,74,-39,20,-78,10,-61,-7,-33,-11,-16,20,3,28,2,33,-7,41,-2,35,10,42,11],4],[[-326,183,-340,205,-352,230,-382,273,-355,291,-299,200,-320,187],3],[[-5,-123,-1,-129,7,-131,14,-127,21,-128,40,-158,37,-171,34,-183,5,-201,-6,-185,-4,-176,-10,-201,-13,-187,-8,-168,-16,-156,-22,-147,-29,-144,-29,-137,-21,-132],4],[[-272,-285,-237,-264,-198,-326,-233,-347],4],[[-157,-37,-147,-54,-171,-69,-176,-61,-186,-62,-200,-66,-210,-75,-230,-43,-203,-26,-171,-7,-171,-22,-163,-25],4],[[269,-389,291,-376,312,-409,330,-439,229,-414,251,-400],1],[[67,-337,86,-369,98,-362,116,-351,132,-341,149,-331,132,-305,115,-307,98,-317],0],[[52,131,83,149,120,88,89,69],8],[[120,-44,138,-74,199,-38,189,-22,185,-15,180,-8],24],[[215,14,227,22,246,-10,261,-30,265,-40,247,-51,236,-58,223,-38,215,-25,210,-17,205,-8,204,1,209,9],0],[[-250,-141,-278,-158,-316,-96,-289,-79,-262,-122],4],[[-204,-221,-230,-238,-269,-175,-241,-158],6],[[394,-390,355,-414,342,-394,329,-373,368,-349,374,-353,382,-366,392,-382],9],[[-144,187,-181,246,-155,262,-113,205],3],[[-32,-112,-59,-129,-97,-71,-70,-53],2],[[-146,-316,-171,-332,-165,-342,-154,-359,-132,-394,-106,-378],16],[[124,267,123,257,130,254,148,225,153,220,126,202,117,218,86,261,107,275,116,275],3],[[-159,-29,-143,-52,-131,-68,-164,-88,-194,-107,-213,-77,-200,-69,-192,-61,-182,-60,-171,-69,-147,-54,-157,-37],7],[[371,352,367,358,342,398,316,382,309,378,338,331],3],[[0,-94,-27,-111,-62,-55,-52,-48,-36,-38,-19,-63],13],[[185,-49,191,-59,205,-50,215,-67,204,-74,198,-82,175,-96,157,-104,152,-95,146,-86,145,-73,167,-59],0],[[113,-160,118,-171,100,-181,104,-187,117,-179,134,-207,121,-215,125,-221,142,-210,149,-222,120,-240,105,-216,96,-200,81,-177],9],[[-337,-12,-335,-20,-325,-45,-316,-44,-311,-51,-304,-47,-296,-60,-327,-79,-332,-71,-338,-61,-360,-25,-365,-17,-335,1,-329,-7],17],[[75,279,82,283,105,298,93,317,89,325,76,346,45,327,58,306,63,299],29],[[-120,256,-136,274,-143,269,-150,265,-113,205,-97,215,-82,224,-97,248,-110,240,-103,250,-109,259],0],[[-77,-193,-67,-198,-62,-206,-64,-215,-97,-240,-112,-225,-123,-207,-89,-181],0],[[-14,226,23,248,-1,287,-38,264],49],[[-389,98,-374,74,-367,63,-339,80,-353,103,-357,109,-366,125,-371,132,-380,126,-394,118],0],[[-32,-290,-50,-301,-65,-311,-80,-287,-84,-280,-71,-273,-51,-261,-23,-243,-14,-257,-42,-275],23],[[-124,-92,-104,-124,-84,-146,-111,-163,-138,-121,-143,-113,-136,-108,-140,-101],4],[[241,62,215,114,208,115,189,103,199,78,205,68,218,48],3],[[-221,311,-240,342,-245,350,-246,358,-220,374,-211,359,-192,329],3],[[278,13,289,-4,260,-22,252,-9,241,10,234,21,240,25,260,42,266,33],5],[[-35,-359,-6,-406,22,-388,-4,-346],2],[[-331,4,-326,-3,-315,3,-296,-33,-290,-42,-297,-50,-292,-57,-264,-40,-269,-32,-278,-22,-297,8,-303,22],26],[[180,314,196,287,165,267,172,255,163,250,155,262,137,287],0],[[71,249,77,253,88,237,100,230,118,200,88,182,70,211,64,219,76,226,83,230,78,238],0],[[-278,276,-247,231,-275,214,-303,260],8],[[-53,411,-58,416,-72,438,34,412,9,391,-10,421,-47,398],3],[[-59,2,-86,-16,-105,11,-114,26,-87,44,-79,33],34],[[130,361,163,385,186,352,153,328],36],[[18,111,44,127,61,104,67,95,72,85,58,77,45,68,33,87],3],[[-304,261,-316,280,-332,307,-306,323,-276,278,-287,272,-296,286,-305,286,-294,268],7],[[213,-137,232,-168,266,-148,246,-116,238,-121,223,-130],44],[[-43,-339,-55,-321,-38,-310,-20,-299,0,-287,12,-306,-15,-322],19],[[302,352,322,321,290,301,280,317,271,333,286,343],2],[[-36,150,-14,114,-43,97,-64,132],28],[[-46,26,-66,60,-36,77,-16,44],13],[[134,183,142,186,150,191,158,196,166,201,176,185,185,170,154,151,144,167],0],[[169,-318,148,-287,162,-279,169,-274,179,-268,191,-288,199,-300],0],[[160,-239,192,-219,211,-249,179,-268],5],[[196,-108,208,-126,213,-137,220,-152,200,-164,192,-151,173,-122],5],[[168,-429,161,-416,149,-397,168,-385,178,-380,198,-411],7],[[110,-269,129,-299,115,-307,98,-317,89,-302,80,-287,96,-277],3],[[-66,125,-47,94,-75,76,-95,107,-78,118],13],[[-81,-36,-109,-54,-128,-22,-100,-4,-90,-21],5],[[-379,193,-350,211,-332,181,-360,161],5],[[182,-268,212,-250,216,-256,225,-271,231,-279,201,-298],1],[[-113,205,-96,178,-100,170,-121,158,-144,187],7],[[-199,347,-218,377,-188,395,-170,364],10],[[-363,-59,-376,-67,-387,-73,-380,-110,-344,-88],8],[[-233,282,-214,251,-243,234,-262,264],2],[[-281,295,-300,325,-271,343,-252,313],3],[[163,-170,182,-200,153,-219,135,-188,144,-182,154,-176],3],[[149,-286,131,-257,151,-244,160,-239,179,-268,169,-274,162,-279],23],[[188,430,184,423,178,417,172,413,164,409,156,406,148,409,141,416,136,424,134,432,189,441],2],[[131,181,139,166,149,150,139,144,129,160,121,155,131,139,117,130,106,147,98,161,109,168],9],[[117,-417,97,-386,126,-369,132,-380,145,-399,131,-408],14],[[66,-273,38,-290,31,-279,19,-258,46,-242],2],[[-180,316,-151,334,-132,304,-161,287],15],[[-354,402,-334,371,-362,354,-381,385],4],[[-147,8,-125,22,-119,26,-108,8,-100,-4,-128,-22,-134,-13],5],[[36,342,19,370,27,375,40,383,49,388,67,360],11],[[-134,-135,-120,-158,-119,-165,-141,-182,-148,-176,-164,-153],25],[[-185,-167,-197,-175,-213,-185,-194,-215,-182,-208,-192,-193,-177,-205,-165,-198,-179,-175],4],[[-95,107,-114,138,-97,148,-86,155,-81,146,-73,133,-67,124,-78,118],5],[[-137,425,-129,412,-123,402,-119,396,-140,383,-148,378,-152,384,-166,407],14],[[-235,-88,-227,-101,-216,-118,-245,-135,-252,-123,-263,-105],7],[[-183,313,-172,296,-165,284,-193,266,-211,296,-200,303],0],[[-361,52,-350,36,-346,30,-338,28,-311,38,-318,47,-322,54,-332,70],0],[[-362,354,-334,371,-316,341,-344,324],8],[[-16,44,1,16,-29,-2,-46,26],0],[[76,-290,82,-300,94,-320,67,-337,48,-306],0],[[113,-91,132,-122,118,-131,104,-139,87,-112,98,-103,104,-97],8],[[-132,426,-99,442,-84,416,-92,411,-115,398],6],[[1,-336,20,-326,48,-358,39,-363,30,-369,24,-373,15,-362,8,-354,4,-345],20],[[-61,-375,-54,-376,-49,-384,-49,-391,-21,-431,-83,-394,-76,-385,-67,-379],9],[[2,386,-29,367,-44,393,-13,412],10],[[387,-234,394,-236,393,-289,385,-287,380,-280,364,-253],12],[[-302,391,-283,361,-311,344,-318,356,-304,365,-308,372,-322,363,-329,374],11],[[-77,378,-96,366,-116,396,-92,411,-79,391],20],[[302,283,321,297,329,300,333,294,337,287,342,279,338,271,318,256,314,263,310,270],3],[[-148,378,-130,348,-120,354,-109,360,-122,394,-140,383],5],[[199,-109,206,-104,221,-94,230,-97,240,-111,237,-120,223,-130,215,-134],3],[[148,-167,140,-156,133,-160,144,-182,135,-188,115,-157,144,-140,163,-170,154,-176],4],[[-80,-423,-106,-439,-122,-411,-98,-396],5],[[-67,190,-66,198,-82,224,-95,216,-90,209,-102,205,-96,195,-91,176],11],[[-3,65,6,75,32,34,26,30,16,27,-12,59],11],[[314,248,327,228,332,220,320,213,305,204,301,212,294,230,297,238,304,239],0],[[94,-430,58,-436,54,-429,48,-421,75,-400],7],[[374,422,373,352,366,363,356,384,347,398,353,402,366,412],5],[[-365,50,-355,34,-351,27,-353,20,-357,10,-376,-2,-383,10],0],[[-89,356,-77,337,-45,357,-57,376],2],[[369,243,358,236,345,229,329,250,339,260,353,268],0],[[148,-354,129,-366,149,-397,168,-385],7],[[-271,-397,-276,-390,-281,-382,-286,-374,-294,-372,-302,-377,-297,-386,-290,-396,-286,-404,-265,-436],2],[[358,-252,350,-240,346,-233,375,-215,380,-224,391,-232,366,-247],13],[[-267,15,-279,34,-251,53,-238,32,-246,28],4],[[117,130,131,139,149,150,159,133,140,121,128,114],4],[[185,170,189,164,193,158,186,150,175,136,163,136,154,151],2],[[-173,-137,-144,-119,-134,-135,-164,-153],5],[[-65,-311,-60,-319,-46,-341,-55,-321,-38,-310,-20,-299,-24,-293,-32,-290,-50,-301],0],[[-194,-152,-223,-169,-233,-153,-204,-136],6],[[85,67,56,49,44,68,57,76,61,70,77,80],11],[[36,342,67,360,72,352,76,346,45,327],0],[[-339,-437,-335,-430,-326,-422,-320,-417,-309,-409,-296,-404,-287,-402,-300,-401,-309,-403,-339,-403,-339,-430],0],[[145,-399,155,-415,127,-432,117,-417,131,-408],6],[[-6,-406,3,-421,32,-404,22,-388],3],[[-180,316,-189,332,-160,349,-151,334],8],[[292,-3,297,-11,301,-18,270,-37,261,-22,268,-18,286,-9],5],[[-189,332,-199,347,-170,364,-160,349],2],[[-192,329,-183,313,-200,303,-211,296,-221,311],0],[[-244,-72,-235,-88,-263,-105,-272,-89],4],[[-243,298,-252,313,-281,295,-271,280,-249,294],4],[[-173,-137,-182,-122,-153,-104,-144,-119],5],[[-120,332,-111,317,-82,335,-91,350],4],[[-350,211,-379,193,-368,241],2],[[26,-384,34,-379,45,-379,55,-367,65,-383,36,-401],17],[[382,331,371,285,353,314,375,328],0],[[-130,348,-120,332,-91,350,-100,365,-109,360,-118,351],5],[[9,-243,37,-226,46,-242,19,-258],5],[[-271,279,-248,292,-243,298,-233,282,-262,264],2],[[-14,-257,-9,-266,-4,-273,-27,-288,-42,-275],3],[[128,114,137,99,169,119,159,132,141,118],11],[[163,136,171,141,189,145,193,155,203,139,172,121],3],[[9,-243,4,-235,0,-228,28,-212,37,-226],3],[[-282,-74,-253,-57,-245,-70,-272,-89],7],[[-213,-185,-217,-179,-223,-169,-194,-152,-185,-167,-197,-175,-205,-172],4],[[-335,393,-320,401,-312,407,-302,391,-329,374],2],[[-349,405,-357,419,-367,434,-321,422,-330,417],3],[[-364,-59,-383,-28,-387,-73,-376,-67],15],[[-328,-327,-352,-328,-352,-304,-339,-303,-339,-311,-328,-314],0],[[178,417,187,403,187,396,187,387,178,392,169,392,160,407,168,410],3],[[-96,366,-89,356,-58,375,-65,386,-77,378],0],[[-349,405,-328,414,-321,422,-312,407,-320,401,-336,395],8],[[-77,159,-52,174,-44,162,-69,146],0],[[158,-348,178,-380,168,-385,148,-354],7],[[-367,63,-361,52,-332,70,-339,80],3],[[93,441,61,422,52,419,44,433],3],[[-120,256,-111,262,-119,284,-136,274],3],[[-391,50,-393,93,-377,58],0],[[-16,89,-3,98,7,82,-6,73],3],[[127,-432,155,-415,164,-430],0],[[-298,437,-289,422,-261,439],8],[[13,-438,27,-430,42,-420,51,-434],10],[[-32,79,-16,89,-9,77,-24,68],0],[[22,355,28,345,10,334,4,344],0],[[-380,303,-368,311,-386,340],7],[[371,284,386,294,393,283,380,276],9],[[-370,431,-365,421,-369,415,-383,411,-392,401],7],[[388,253,380,265,393,283],10],[[366,107,376,85,374,112],9],[[-341,-297,-355,-297,-352,-289,-340,-288],0],[[185,-440,197,-433,203,-429,212,-435],4],[[-66,-27,-77,-33,-86,-20],0],[[-394,141,-386,146,-390,164],13],[[339,441,331,435,324,433,322,440],3],[[393,283,380,276,385,268],1]],"pois":[[-323,133,"culture","Seattle Art Museum"],[-392,223,"culture","Showbox at the Market"],[20,295,"culture","5th Avenue Theater"],[-11,346,"culture","Museum of Illusions"],[-258,237,"culture","The Triple Door"],[-174,-189,"culture","Michael Birawer Gallery"],[316,-158,"culture","Seattle Presents"],[352,-161,"culture","Seattle Municipal Tower Ga"],[-83,380,"food","Elephant and Castle"],[-107,-349,"food","Owl 'N Thistle"],[25,-433,"food","Cocoa Banana"],[-49,162,"food","Purple Cafe and Wine Bar -"],[102,-387,"food","The Bistro"],[-347,174,"food","Musubi Kai"],[114,424,"food","Cortina"],[-2,152,"food","4th Avenue Espresso Bar"],[-71,195,"food","The Capital Grille"],[-192,271,"food","Gelatiamo"],[-38,212,"food","Fogo de Chão"],[29,369,"food","Blue Water Taco Grill"],[-331,426,"food","Pho 25"],[-273,34,"food","The Diller Room"],[-355,15,"food","Noi Thai Cuisine"],[-330,61,"food","Mason's Famous Lobster Rol"],[-221,252,"food","Wild Ginger - Seattle"],[-293,257,"food","Hot As Pho!"],[-294,325,"food","Spice King"],[51,65,"food","1928 Tap and Grill"],[-268,-38,"food","Reuben’s Brews"],[-304,15,"food","Von's 1000 Spirits"],[-143,-178,"food","Rosebay"],[-258,-173,"food","Skalka"],[113,-219,"food","Caffe D'arte"],[5,-229,"food","Metropolitan Grill"],[-122,-307,"food","Ferry Noodle House"],[-361,-277,"food","Ivar's Acres of Clams"],[-261,387,"food","Chipotle"],[-25,376,"food","Freya Bakery & Cafe"],[-278,415,"food","Market at Century Square"],[-386,-214,"food","The Frankfurter"],[-178,372,"food","Veggie Grill"],[155,-282,"food","Piroshki on 3rd"],[127,-306,"food","Pegasus Coffee"],[-154,-330,"food","Top Pot Doughnuts"],[119,331,"food","MOD Pizza"],[-358,104,"food","Fonté Coffee"],[152,5,"food","Howdy Y'all Coffee"],[98,298,"food","Redtrees"],[-175,173,"food","Honor Coffee & Tea"],[15,428,"food","Sushi Kudasai"],[-66,2,"food","Potbelly"],[22,-72,"food","Mel's Market"],[-23,-103,"food","Joy Bento"],[26,37,"food","Marin"],[-28,-56,"food","Phoenix Cafe"],[-57,-123,"food","Mighty-O Donuts"],[46,-104,"food","Market Fresh"],[50,-56,"food","Soups du Jour"],[-41,-149,"food","Pabla Punjabi Cuisine"],[-6,-163,"food","Atlantic Street Pizza"],[-83,-80,"food","Poke Alice"],[-21,83,"food","Bernard's on Seneca"],[-292,-86,"food","Post Alley Pizza"],[382,114,"food","Coffee Tree and Bop"],[-312,94,"food","Market"],[23,110,"food","Trace"],[135,389,"food","Starbucks"],[55,427,"food","Vivienne's Bistro"],[146,285,"food","Voxx Coffee"],[169,183,"food","Regatta Bar & Grille"],[336,-202,"food","Chew Chews"],[70,221,"food","Mustardseed Cafe & Caterin"],[257,-261,"food","Starbucks"],[-128,241,"food","Union Deli"],[32,184,"food","Founders Club"],[-142,-57,"food","Walla Walla Farms Cafe & C"],[-35,430,"food","Starbucks"],[350,343,"food","A Pizza Mart"],[138,104,"food","Tulio"],[35,217,"food","The George"],[259,31,"food","The Fig and the Judge"],[308,-226,"food","The Organic Coup"],[-46,109,"food","The Original Deli"],[272,-234,"food","Elemental Pizza - Columbia"],[237,-55,"food","Madison Street Market & De"],[-369,312,"food","Ben Paris"],[226,15,"food","Retro Coffee"],[-221,64,"food","Ladro"],[-313,288,"food","Evergreens"],[-89,298,"food","Mendocino Farms"],[-69,435,"food","Olympia Coffee"],[-154,315,"food","Harbor Cafe"],[251,-202,"food","Monorail Espresso"],[-259,-292,"food","Super Chix"],[-236,-334,"food","aroom"],[-292,135,"food","Porter"],[188,-441,"shop","Nine Swans"],[-65,-305,"shop","Mosaic Salon & Spa"],[-331,215,"shop","Target"],[66,-409,"shop","Chief Printing"],[158,-432,"shop","LMI Office Supply"],[123,-424,"shop","Sew Generously"],[-113,338,"shop","Men's Wearhouse"],[-177,435,"shop","Portland Leather"],[-142,414,"shop","Carhartt"],[-87,230,"shop","Northwest Pendleton"],[-217,310,"shop","Samuels Jewelers"],[8,252,"shop","Suitsupply"],[-386,423,"shop","John Fluevog Shoes"],[-237,-94,"shop","Patricia Rovzar Gallery"],[-210,-53,"shop","Eyes On You"],[-361,-96,"shop","McKinnon Furniture"],[71,140,"shop","Community Grocery and Teri"],[-275,-210,"shop","CBD Furniture"],[-177,-124,"shop","Watson Kennedy"],[87,-181,"shop","7-Eleven"],[-176,84,"shop","Abmeyer & Wood Fine Art"],[-106,137,"shop","Steinway Piano Gallery"],[-152,262,"shop","Seattle Vision"],[357,313,"shop","Han's Grocery"],[88,405,"shop","Floral Masters"],[100,373,"shop","Marco"],[-22,-256,"shop","Goodie Box"],[-151,43,"shop","Peter Lopez Salon"],[275,-109,"shop","The UPS Store"],[-204,213,"shop","Benaroya Hall Ticket Offic"],[-157,-147,"shop","Moorea Seal"],[-211,145,"shop","Delicatus"],[76,-84,"shop","Belle Epicurean"],[-246,-8,"shop","The Shop by Porter"]],"signals":[[168,216],[-247,-42],[217,137],[345,-439],[-134,-406],[-184,-328],[-232,-250],[-281,-172],[270,280],[115,-255],[198,-202],[279,-153],[-351,308],[-268,361],[-187,411],[-198,-121],[-115,-69],[-33,-18],[50,33],[133,85],[302,188],[384,239],[-4,-437],[-150,-200],[-296,37],[-248,-367],[265,57],[121,293],[52,403],[-66,-148],[17,-96],[100,-46],[182,5],[349,109],[-164,9],[-80,60],[1,111],[85,164],[334,317],[81,-384],[-214,88],[-282,198],[-198,249],[-117,299],[-31,352],[250,-282],[330,-233],[-48,190],[36,242],[65,-176],[149,-125],[231,-74],[212,-412],[298,-360],[379,-310],[-363,147],[164,-334],[-391,-131],[-344,-208],[-66,-364],[-305,-297],[-180,-433],[-211,-437],[-45,-368],[-109,-267],[-30,-237],[-27,-215],[22,-294],[43,-298]],"lamps":[[-11,201],[11,214],[54,-171],[40,-152],[16,-110],[33,-95],[45,-124],[55,-142],[68,-162],[-393,-150],[-381,-175],[-367,-122],[384,41],[374,58],[214,328],[246,326],[246,298],[232,339],[219,301],[209,280],[242,359],[299,424],[290,412],[-73,-376],[-87,-385],[-309,-315],[-26,331],[34,257],[-3,228],[23,244],[18,259],[10,297],[-11,330],[0,312],[-15,313]],"trees":[[-358,-5],[-340,8],[-311,23],[14,129],[28,137],[-9,145],[45,148],[61,157],[-18,162],[-27,177],[-1,188],[-26,192],[9,198],[21,221],[72,220],[62,230],[86,231],[78,244],[353,307],[20,-119],[44,-156],[34,-109],[47,-129],[58,-147],[-247,-343],[-274,-299],[-370,-143],[-361,-158],[-354,-169],[-344,-185],[-324,-219],[-317,-231],[-309,-242],[-302,-253],[-295,-265],[-254,-332],[-263,-316],[-235,-352],[-150,-424],[-161,-432],[-323,-202],[-307,-194],[-292,-184],[-370,-123],[-266,-279],[-252,-270],[-218,-392],[-208,-408],[-208,-430],[-215,-419],[-225,-404],[-232,-393],[-253,-392],[-246,-403],[-244,-416],[-224,-438],[-235,-431],[-273,-359],[-284,-351],[-286,-336],[-298,-325],[-294,-311],[-65,-371],[-100,-392],[-122,-416],[-80,-380],[-112,-399],[-111,-438],[-33,-373],[-44,-382],[-16,-430],[-22,-418],[-33,-401],[102,-434],[94,-421],[81,-400],[-169,-340],[-168,-312],[-148,-300],[-135,-292],[-122,-263],[-20,-331],[-35,-340],[-58,-331],[-66,-318],[53,-354],[-170,429],[-248,363],[13,238],[-24,327],[1,231],[21,255],[-21,216],[0,289],[-9,304]],"parks":[[[173,42,186,21,213,37,198,61]],[[190,74,174,99,179,84,163,92,148,82,161,61,171,60]],[[374,-353,386,-345,392,-382,383,-368]],[[219,300,210,294,208,310,197,315,209,322]],[[216,314,210,327,220,326,226,316,228,303,230,292,219,296]],[[294,250,315,252,296,284,281,275,282,265]],[[-290,-369,-282,-381,-212,-442,-241,-395,-248,-384,-263,-361,-290,-320,-297,-303,-305,-289,-315,-272,-332,-251,-346,-223,-352,-213,-357,-204,-372,-181,-387,-162,-392,-146,-389,-210,-382,-220,-375,-230,-341,-286,-328,-308,-321,-320,-305,-345]]]}`),jh={bounds:Yh,nodes:$h,edges:Jh,levels:Zh,details:Kh},Ze=jh,St=new Map(Ze.nodes.map(i=>[i.id,i])),rn=new Map;for(const i of Ze.nodes)rn.set(i.id,[]);for(const i of Ze.edges){const e=St.get(i.from),t=St.get(i.to),n=Math.hypot(t.x-e.x,t.y-e.y);rn.get(i.from).push({to:i.to,edge:i,angle:Math.atan2(t.y-e.y,t.x-e.x),len:n}),i.oneway||rn.get(i.to).push({to:i.from,edge:i,angle:Math.atan2(e.y-t.y,e.x-t.x),len:n})}const Qh=i=>Math.atan2(Math.sin(i),Math.cos(i));function Ds(i,e){return Qh(e-i)}function Jr(i,e){const t=St.get(i),n=St.get(e);return{from:i,to:e,dist:0,len:Math.hypot(n.x-t.x,n.y-t.y),speed:0,x:t.x,y:t.y,heading:Math.atan2(n.y-t.y,n.x-t.x),street:""}}function fl(i,e){if(i===e)return null;const t=new Map([[i,-1]]),n=[i];for(;n.length;){const s=n.shift();for(const r of rn.get(s)??[])if(!t.has(r.to)){if(t.set(r.to,s),r.to===e){let o=e;for(;t.get(o)!==i&&t.get(o)!==-1;)o=t.get(o);return o}n.push(r.to)}}return null}function Ho(i,e){let t=Ze.nodes[0].id,n=1e18;for(const s of Ze.nodes){const r=(s.x-i)**2+(s.y-e)**2;r<n&&(n=r,t=s.id)}return t}function eu(i,e,t,n,s,r,o,a){const c=(t-i)*(a-r)-(n-e)*(o-s);if(Math.abs(c)<1e-9)return!1;const l=((s-i)*(a-r)-(r-e)*(o-s))/c,h=((s-i)*(n-e)-(r-e)*(t-i))/c;return l>.02&&l<.98&&h>0&&h<1}const za=Ze.details.buildings.map(([i])=>{let e=1e9,t=-1e9,n=1e9,s=-1e9;for(let l=0;l<i.length;l+=2)e=Math.min(e,i[l]),t=Math.max(t,i[l]),n=Math.min(n,i[l+1]),s=Math.max(s,i[l+1]);let r=0,o=0;const a=i.length/2;for(let l=0;l<i.length;l+=2)r+=i[l]/a,o+=i[l+1]/a;const c=i.map((l,h)=>h%2===0?r+(l-r)*.78:o+(l-o)*.78);return{poly:i,shrunk:c,cx:r,cy:o,minX:e,maxX:t,minY:n,maxY:s}});function tu(i,e,t,n){for(const{poly:s,minX:r,maxX:o,minY:a,maxY:c}of za)if(!(Math.max(i,t)<r||Math.min(i,t)>o||Math.max(e,n)<a||Math.min(e,n)>c))for(let l=0;l<s.length;l+=2){const h=(l+2)%s.length;if(eu(i,e,t,n,s[l],s[l+1],s[h],s[h+1]))return!1}return!0}function Go(i,e,t){return(rn.get(i)??[]).filter(n=>n.to!==t||(rn.get(i)??[]).length===1)}function Zr(i,e,t,n,s){const r=rn.get(i)??[];if(!r.length)return null;const o=Go(i,e,t);return o.length?o.map(c=>({a:c,rel:Ds(e,c.angle)})).sort((c,l)=>Math.abs(c.rel)-Math.abs(l.rel))[0].a:r[0]}function Hc(i){const e=Ur(i);if(e.length<2)return null;let n=55,s=e[e.length-1].x,r=e[e.length-1].y,o=0;for(let l=0;l+1<e.length;l++){const h=e[l],u=e[l+1],f=Math.hypot(u.x-h.x,u.y-h.y);if(l===0&&(o=Math.hypot(u.x-i.player.x,u.y-i.player.y)),n<=f){s=h.x+(u.x-h.x)*(n/f),r=h.y+(u.y-h.y)*(n/f);break}n-=f}const a=Math.atan2(r-i.player.y,s-i.player.x),c=Ds(i.player.heading,a);return{turn:Math.abs(c)<.35?"straight":c>0?"left":"right",angle:a,to:i.exitId,dist:o}}function Ur(i){const e=Ho(i.player.x,i.player.y),t=i.exitId;if(e===t){const f=St.get(t);return[{x:i.player.x,y:i.player.y},{x:f.x,y:f.y}]}const n=new Map([[e,-1]]),s=[e];for(;s.length;){const f=s.shift();if(f===t)break;for(const p of rn.get(f)??[])n.has(p.to)||(n.set(p.to,f),s.push(p.to))}if(!n.has(t))return[];const r=[];for(let f=t;f!==-1;f=n.get(f))r.unshift(f);const o=r.map(f=>{const p=St.get(f);return{x:p.x,y:p.y}});if(o.length<2)return o;const a=o[0],c=o[1],l=c.x-a.x,h=c.y-a.y,u=Math.max(0,Math.min(1,((i.player.x-a.x)*l+(i.player.y-a.y)*h)/(l*l+h*h||1)));return[{x:a.x+l*u,y:a.y+h*u},...o.slice(1)]}function Gc(i,e){const t=Ze.levels[Math.min(i,Ze.levels.length-1)],n=t.startNodeId,s=(rn.get(n)??[])[0],r=Jr(n,s.to);r.street=s.edge.street;const o=t.exitNodeIds[0],a=Ze.nodes.filter(h=>(rn.get(h.id)??[]).length>0&&Math.hypot(h.x-r.x,h.y-r.y)>320).sort(()=>e()-.5),c=[];for(let h=0;h<t.policeCount;h++){const u=a[h%a.length],f=(rn.get(u.id)??[])[0];c.push({...Jr(u.id,f.to),mode:"patrol",targetNode:u.id,sees:!1,lastKnown:null})}const l=[];for(let h=0;h<26;h++){const u=Ze.edges[Math.floor(e()*Ze.edges.length)],f=!u.oneway&&e()>.5,p=Jr(f?u.to:u.from,f?u.from:u.to);p.dist=e()*p.len,p.speed=13+e()*7,p.street=u.street,l.push({...p,lane:e()>.5?1:-1,hue:e()})}return{lane:0,laneTarget:0,traffic:l,crashCooldown:0,level:i,time:0,player:r,police:c,input:{steer:0,brake:!1,nitro:!1},steerAngle:0,autoAt:-1,nitro:1,offRoad:!1,eye:0,bust:0,spotted:!1,searching:!1,loseTimer:0,searchTimer:0,exitId:o,phase:"intro",score:0,spottedCount:0,nearMisses:0,drift:0,message:"",auto:!1,nearMissCooldown:0}}function dl(i,e,t){let n=i.speed*e,s=0;for(;n>0&&s++<8;){const c=i.len-i.dist;if(n<c){i.dist+=n,n=0;break}n-=c;const l=i.to,h=i.from,u=t(l,i.heading,h);if(!u){i.dist=i.len;break}i.from=l,i.to=u.to,i.len=u.len,i.dist=0,i.street=u.edge.street,i.heading=u.angle}const r=St.get(i.from),o=St.get(i.to),a=i.len?i.dist/i.len:0;i.x=r.x+(o.x-r.x)*a,i.y=r.y+(o.y-r.y)*a}function Vc(i){return i.spotted||i.searching||i.eye>.02}const pl=Ze.edges.map(i=>{const e=St.get(i.from),t=St.get(i.to);return{e:i,ax:e.x,ay:e.y,bx:t.x,by:t.y,len:Math.hypot(t.x-e.x,t.y-e.y),half:i.roadClass==="primary"?12:i.roadClass==="secondary"?10:8}});function nu(i,e){let t=pl[0],n=1e18,s=0,r=i,o=e;for(const a of pl){const c=a.bx-a.ax,l=a.by-a.ay,h=Math.max(0,Math.min(1,((i-a.ax)*c+(e-a.ay)*l)/(a.len*a.len))),u=a.ax+c*h,f=a.ay+l*h,p=(i-u)**2+(e-f)**2;p<n&&(n=p,t=a,s=h,r=u,o=f)}return{seg:t,dist:Math.sqrt(n),t:s,x:r,y:o}}function ml(i,e,t){let n=!1;for(let s=0,r=t.length-2;s<t.length;r=s,s+=2){const o=t[s],a=t[s+1],c=t[r],l=t[r+1];a>e!=l>e&&i<(c-o)*(e-a)/(l-a)+o&&(n=!n)}return n}function iu(i){const e=i.player;for(const t of za){if(e.x<t.minX||e.x>t.maxX||e.y<t.minY||e.y>t.maxY||!ml(e.x,e.y,t.shrunk))continue;let n=e.x-t.cx,s=e.y-t.cy;const r=Math.hypot(n,s)||1;n/=r,s/=r;for(let o=0;o<40&&ml(e.x,e.y,t.shrunk);o++)e.x+=n*1.2,e.y+=s*1.2;e.speed>11&&(e.speed=11,i.message="CRASH");return}}function su(i,e){const t=i.player,n=i.input;i.steerAngle+=(n.steer-i.steerAngle)*Math.min(1,e*Ke.steerResponse);const s=nu(t.x,t.y);i.offRoad=s.dist>s.seg.half+2.5;const r=n.nitro&&i.nitro>.02&&!n.brake;i.nitro=Math.max(0,Math.min(1,i.nitro+(r?-.34:Ke.nitroRegen)*e));let o=n.brake?Ke.brakeSpeed:r?Ke.nitroSpeed:Ke.playerCruise;i.offRoad&&(o=Math.min(o,Ke.offRoadSpeed)),o-=Math.abs(i.steerAngle)*Math.min(9,t.speed*.22);const a=n.brake?34:Ke.accel;t.speed+=Math.sign(o-t.speed)*Math.min(Math.abs(o-t.speed),a*e);const c=Math.min(1,t.speed/16)*(1-Math.max(0,t.speed-34)*.008);if(t.heading+=i.steerAngle*Ke.steerRate*c*e,t.x+=Math.cos(t.heading)*t.speed*e,t.y+=Math.sin(t.heading)*t.speed*e,i.offRoad&&s.dist>s.seg.half+7){const h=Math.min(1,e*1.6);t.x+=(s.x-t.x)*h*.24,t.y+=(s.y-t.y)*h*.24}iu(i),t.from=s.seg.e.from,t.to=s.seg.e.to,t.len=s.seg.len,t.dist=s.t*s.seg.len,t.street=s.seg.e.street,i.drift=Math.abs(i.steerAngle)>.82&&t.speed>24?Math.min(1,i.drift+e*2.4):Math.max(0,i.drift-e*1.8);const l=St.get(i.exitId);!Vc(i)&&Math.hypot(t.x-l.x,t.y-l.y)<19&&(i.phase="escaped",i.score+=500)}function ru(i,e,t){if(i.phase!=="playing")return;i.time+=e;const n=i.player;if(su(i,e),i.phase!=="playing")return;let s=!1,r=1e9;for(const l of i.police){const h=n.x-l.x,u=n.y-l.y,f=Math.hypot(h,u),p=Math.abs(Ds(l.heading,Math.atan2(u,h)));l.sees=f<Ke.coneRange&&(p<Ke.coneHalfAngle||f<26)&&tu(l.x,l.y,n.x,n.y),l.sees&&(s=!0,r=Math.min(r,f),l.lastKnown={x:n.x,y:n.y})}if(s){const l=1.6-Math.min(1,r/Ke.coneRange);i.eye=Math.min(1,i.eye+e/Ke.eyeFillSec*l),i.loseTimer=0,i.eye>=1&&!i.spotted&&(i.spotted=!0,i.searching=!1,i.spottedCount++,i.message="SPOTTED")}else i.eye=Math.max(0,i.eye-e/Ke.eyeDrainSec),i.spotted?(i.loseTimer+=e,i.loseTimer>Ke.loseSightSec&&(i.spotted=!1,i.searching=!0,i.searchTimer=Ke.searchSec,i.eye=0,i.message="LOST THEM",i.score+=150)):i.searching&&(i.searchTimer-=e,i.searchTimer<=0&&(i.searching=!1,i.message="CLEAR"));const o=i.police.some(l=>l.sees&&Math.hypot(n.x-l.x,n.y-l.y)<Ke.bustRange);if(i.spotted&&o?i.bust=Math.min(1,i.bust+e/Ke.bustFillSec):i.bust=Math.max(0,i.bust-e/Ke.bustDrainSec),i.bust>=1){i.phase="busted";return}i.nearMissCooldown-=e,i.nearMissCooldown<=0&&i.police.some(l=>!l.sees&&Math.hypot(n.x-l.x,n.y-l.y)<20)&&(i.nearMisses++,i.score+=75,i.nearMissCooldown=3,i.message="NEAR MISS +75");const a=Ke.policeChaseEdge[Math.min(i.level,4)];for(const l of i.police){l.mode=l.sees&&i.eye>.15?i.spotted?"chase":"follow":i.searching&&l.lastKnown?"search":"patrol";const h=l.mode==="chase"?Ke.playerCruise+a:l.mode==="follow"?Ke.policeCruise+1:l.mode==="search"?Ke.policeCruise:Ke.policeCruise-7;l.speed+=Math.sign(h-l.speed)*Math.min(Math.abs(h-l.speed),18*e),dl(l,e,(u,f,p)=>{if(l.mode==="chase"||l.mode==="follow"){const x=Ho(n.x+Math.cos(n.heading)*40,n.y+Math.sin(n.heading)*40),m=fl(u,x),d=(rn.get(u)??[]).find(_=>_.to===m);return d||Zr(u,f,p)}if(l.mode==="search"&&l.lastKnown){const x=fl(u,Ho(l.lastKnown.x,l.lastKnown.y)),m=(rn.get(u)??[]).find(d=>d.to===x);if(m&&t()>.25)return m}const g=Go(u,f,p);return g[Math.floor(t()*g.length)]??Zr(u,f,p)})}i.crashCooldown-=e;for(const l of i.traffic){dl(l,e,(f,p,g)=>{const x=Go(f,p,g);return x[Math.floor(t()*x.length)]??Zr(f,p,g)});const h=Math.hypot(n.x-l.x,n.y-l.y),u=Math.abs(Ds(n.heading,l.heading))<.6;h<7.5&&i.crashCooldown<=0?(n.speed=Math.min(n.speed,9),i.crashCooldown=2.5,i.message="CRASH",i.bust=Math.min(1,i.bust+(i.spotted?.12:0))):u&&h<13&&h>=7.5&&n.speed>l.speed+12&&i.nearMissCooldown<=0&&(i.nearMisses++,i.score+=60,i.nearMissCooldown=2,i.message="TRAFFIC NEAR MISS +60")}i.police.some(l=>l.mode==="chase"&&Math.hypot(n.x-l.x,n.y-l.y)<16)&&i.spotted&&(i.bust=Math.min(1,i.bust+e*.05)),i.score+=e*2}function ou(i,e,t=!1){let n=Ze.edges[0],s=0,r=-1;for(const f of Ze.edges){const p=St.get(f.from),g=St.get(f.to),x=Math.hypot(g.x-p.x,g.y-p.y);if(x<120)continue;const m=p.x+(g.x-p.x)*.7,d=p.y+(g.y-p.y)*.7,E=za.filter(v=>Math.hypot(v.cx-m,v.cy-d)<100).length+x/1e3;E>r&&(r=E,s=x,n=f)}const o=St.get(n.from),a=St.get(n.to),c=Math.atan2(a.y-o.y,a.x-o.x),l=(f,p)=>{f.from=n.from,f.to=n.to,f.len=s,f.dist=p,f.heading=c,f.street=n.street;const g=p/s;f.x=o.x+(a.x-o.x)*g,f.y=o.y+(a.y-o.y)*g},h=Math.max(s*.62,Math.min(s-24,(e??0)+24));l(i.player,h),i.player.speed=Ke.playerCruise;const u=Ze.nodes.reduce((f,p)=>Math.hypot(p.x-i.player.x,p.y-i.player.y)>Math.hypot(f.x-i.player.x,f.y-i.player.y)?p:f,Ze.nodes[0]);return i.police.forEach((f,p)=>{p===0&&e!==null?(l(f,h-e),f.speed=Ke.playerCruise,f.mode="chase",f.sees=!0):(f.x=u.x+p*9,f.y=u.y,f.speed=0,f.mode="patrol",f.sees=!1),f.lastKnown=null}),i.traffic.forEach((f,p)=>{t&&p<2?(l(f,Math.min(s-8,h+36+p*26)),f.lane=p===0?-1:1,f.speed=15):(f.x=u.x,f.y=u.y-30-p*9,f.speed=0)}),i.phase="playing",i.auto=!1,i.time=Math.max(i.time,4),i.spotted=e!==null,i.searching=!1,i.eye=e!==null?1:0,i.bust=e!==null?.3:0,i.input={steer:0,brake:!1,nitro:!1},i.steerAngle=0,i.message="",{edge:n.street,playerDist:h,edgeLen:s}}function au(i){if(!i.auto||i.time-i.autoAt<.12)return;i.autoAt=i.time;const e=i.player,t=Ur(i);if(t.length<2)return;let n=30,s=t[t.length-1].x,r=t[t.length-1].y;for(let a=0;a+1<t.length;a++){const c=t[a],l=t[a+1],h=Math.hypot(l.x-c.x,l.y-c.y);if(n<=h){s=c.x+(l.x-c.x)*(n/h),r=c.y+(l.y-c.y)*(n/h);break}n-=h}const o=Ds(e.heading,Math.atan2(r-e.y,s-e.x));i.input.steer=o>.07?1:o<-.07?-1:0,i.input.brake=Math.abs(o)>.85&&e.speed>18,i.input.nitro=Math.abs(o)<.12&&i.spotted}const lu=i=>Math.atan2(Math.sin(i),Math.cos(i));function Wc(i){const e=i-Math.PI/4;return{x:Math.cos(e),y:-Math.sin(e)/Math.sqrt(3)}}function cu(i){return{x:-Math.sin(i),y:-Math.cos(i)}}function hu(i){return Math.atan2(i.y,i.x)*180/Math.PI}const uu=.18;function fu(i,e,t){const n=lu(e-i),s=Math.abs(n)>2.4,r=s||Math.abs(n)<uu?null:n>0?"left":"right",o=t==="iso"?Wc(s?i:e):cu(s?0:n);return{rel:n,hold:r,deg:hu(o)}}function du(i,e,t,n){const s=24+e*.42,r=Wc(i),o=Math.abs(s*r.x)/(t*n),a=Math.abs(s*r.y)/t,c=Math.min(1,.24/Math.max(o,1e-6),.2/Math.max(a,1e-6));return s*c}const gl=198,_l=108,xl=1.95,pu=2.06,mu=2.53,gu=.64,qs=(i,e,t)=>Math.max(e,Math.min(t,i));function vl(i){const e=Math.max(4,i),t=qs(1.55+e*.015,1.6,3.05),n=e<16?qs(-.45+e*.035,-.45,.12):qs(.05+e*.0037,.12,.42),s=e*(1-n),r=Math.max(4.5,s-mu*t),o=xl*t/(2*r*gu),a=qs(2*Math.atan(o)*180/Math.PI,9,50),c=2*r*Math.tan(a*Math.PI/360);return{scale:t,fovDeg:a,camFrac:n,estHeightPx:_l*(xl*t)/c,estWidthPx:gl*(pu*t)/(c*(gl/_l))}}function Xc(i,e){const t=Math.cos(i.heading),n=Math.sin(i.heading);let s=0,r=1/0;e.forEach((a,c)=>{const l=(a.x-i.x)*t+(a.y-i.y)*n,h=Math.hypot(a.x-i.x,a.y-i.y),u=l+h*.35;u<r&&(r=u,s=c)});const o=e[s];return{index:s,dist:Math.hypot(o.x-i.x,o.y-i.y),behind:-((o.x-i.x)*t+(o.y-i.y)*n)}}/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const ka="180",_u=0,yl=1,xu=2,qc=1,Yc=2,On=3,ii=0,qt=1,Pt=2,ei=0,es=1,xn=2,Ml=3,Sl=4,vu=5,_i=100,yu=101,Mu=102,Su=103,Eu=104,bu=200,wu=201,Tu=202,Au=203,Vo=204,Wo=205,Cu=206,Ru=207,Pu=208,Lu=209,Iu=210,Du=211,Uu=212,Nu=213,Fu=214,Xo=0,qo=1,Yo=2,is=3,$o=4,Jo=5,Zo=6,Ko=7,$c=0,Ou=1,Bu=2,ti=0,zu=1,ku=2,Hu=3,Jc=4,Gu=5,Vu=6,Wu=7,Zc=300,ss=301,rs=302,Nr=303,jo=304,Wr=306,Us=1e3,yi=1001,Qo=1002,on=1003,Xu=1004,Ys=1005,Tn=1006,Kr=1007,Mi=1008,Rn=1009,Kc=1010,jc=1011,Ns=1012,Ha=1013,Ti=1014,An=1015,Vs=1016,Ga=1017,Va=1018,Fs=1020,Qc=35902,eh=35899,th=1021,nh=1022,yn=1023,Os=1026,Bs=1027,Wa=1028,Xa=1029,ih=1030,qa=1031,Ya=1033,Cr=33776,Rr=33777,Pr=33778,Lr=33779,ea=35840,ta=35841,na=35842,ia=35843,sa=36196,ra=37492,oa=37496,aa=37808,la=37809,ca=37810,ha=37811,ua=37812,fa=37813,da=37814,pa=37815,ma=37816,ga=37817,_a=37818,xa=37819,va=37820,ya=37821,Ma=36492,Sa=36494,Ea=36495,ba=36283,wa=36284,Ta=36285,Aa=36286,qu=3200,Yu=3201,sh=0,$u=1,vn="",tn="srgb",os="srgb-linear",Fr="linear",gt="srgb",Ii=7680,El=519,Ju=512,Zu=513,Ku=514,rh=515,ju=516,Qu=517,ef=518,tf=519,Ca=35044,bl="300 es",Cn=2e3,Or=2001;class us{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){const n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){const n=this._listeners;if(n===void 0)return;const s=n[e];if(s!==void 0){const r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const n=t[e.type];if(n!==void 0){e.target=this;const s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}}const Nt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Ir=Math.PI/180,Ra=180/Math.PI;function Hn(){const i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Nt[i&255]+Nt[i>>8&255]+Nt[i>>16&255]+Nt[i>>24&255]+"-"+Nt[e&255]+Nt[e>>8&255]+"-"+Nt[e>>16&15|64]+Nt[e>>24&255]+"-"+Nt[t&63|128]+Nt[t>>8&255]+"-"+Nt[t>>16&255]+Nt[t>>24&255]+Nt[n&255]+Nt[n>>8&255]+Nt[n>>16&255]+Nt[n>>24&255]).toLowerCase()}function it(i,e,t){return Math.max(e,Math.min(t,i))}function nf(i,e){return(i%e+e)%e}function jr(i,e,t){return(1-t)*i+t*e}function bn(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function _t(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}class fe{constructor(e=0,t=0){fe.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=it(this.x,e.x,t.x),this.y=it(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=it(this.x,e,t),this.y=it(this.y,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(it(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(it(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*n-o*s+e.x,this.y=r*s+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class wn{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,o,a){let c=n[s+0],l=n[s+1],h=n[s+2],u=n[s+3];const f=r[o+0],p=r[o+1],g=r[o+2],x=r[o+3];if(a===0){e[t+0]=c,e[t+1]=l,e[t+2]=h,e[t+3]=u;return}if(a===1){e[t+0]=f,e[t+1]=p,e[t+2]=g,e[t+3]=x;return}if(u!==x||c!==f||l!==p||h!==g){let m=1-a;const d=c*f+l*p+h*g+u*x,_=d>=0?1:-1,E=1-d*d;if(E>Number.EPSILON){const C=Math.sqrt(E),P=Math.atan2(C,d*_);m=Math.sin(m*P)/C,a=Math.sin(a*P)/C}const v=a*_;if(c=c*m+f*v,l=l*m+p*v,h=h*m+g*v,u=u*m+x*v,m===1-a){const C=1/Math.sqrt(c*c+l*l+h*h+u*u);c*=C,l*=C,h*=C,u*=C}}e[t]=c,e[t+1]=l,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,s,r,o){const a=n[s],c=n[s+1],l=n[s+2],h=n[s+3],u=r[o],f=r[o+1],p=r[o+2],g=r[o+3];return e[t]=a*g+h*u+c*p-l*f,e[t+1]=c*g+h*f+l*u-a*p,e[t+2]=l*g+h*p+a*f-c*u,e[t+3]=h*g-a*u-c*f-l*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,c=Math.sin,l=a(n/2),h=a(s/2),u=a(r/2),f=c(n/2),p=c(s/2),g=c(r/2);switch(o){case"XYZ":this._x=f*h*u+l*p*g,this._y=l*p*u-f*h*g,this._z=l*h*g+f*p*u,this._w=l*h*u-f*p*g;break;case"YXZ":this._x=f*h*u+l*p*g,this._y=l*p*u-f*h*g,this._z=l*h*g-f*p*u,this._w=l*h*u+f*p*g;break;case"ZXY":this._x=f*h*u-l*p*g,this._y=l*p*u+f*h*g,this._z=l*h*g+f*p*u,this._w=l*h*u-f*p*g;break;case"ZYX":this._x=f*h*u-l*p*g,this._y=l*p*u+f*h*g,this._z=l*h*g-f*p*u,this._w=l*h*u+f*p*g;break;case"YZX":this._x=f*h*u+l*p*g,this._y=l*p*u+f*h*g,this._z=l*h*g-f*p*u,this._w=l*h*u-f*p*g;break;case"XZY":this._x=f*h*u-l*p*g,this._y=l*p*u-f*h*g,this._z=l*h*g+f*p*u,this._w=l*h*u+f*p*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],s=t[4],r=t[8],o=t[1],a=t[5],c=t[9],l=t[2],h=t[6],u=t[10],f=n+a+u;if(f>0){const p=.5/Math.sqrt(f+1);this._w=.25/p,this._x=(h-c)*p,this._y=(r-l)*p,this._z=(o-s)*p}else if(n>a&&n>u){const p=2*Math.sqrt(1+n-a-u);this._w=(h-c)/p,this._x=.25*p,this._y=(s+o)/p,this._z=(r+l)/p}else if(a>u){const p=2*Math.sqrt(1+a-n-u);this._w=(r-l)/p,this._x=(s+o)/p,this._y=.25*p,this._z=(c+h)/p}else{const p=2*Math.sqrt(1+u-n-a);this._w=(o-s)/p,this._x=(r+l)/p,this._y=(c+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(it(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,s=e._y,r=e._z,o=e._w,a=t._x,c=t._y,l=t._z,h=t._w;return this._x=n*h+o*a+s*l-r*c,this._y=s*h+o*c+r*a-n*l,this._z=r*h+o*l+n*c-s*a,this._w=o*h-n*a-s*c-r*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);const n=this._x,s=this._y,r=this._z,o=this._w;let a=o*e._w+n*e._x+s*e._y+r*e._z;if(a<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,a=-a):this.copy(e),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;const c=1-a*a;if(c<=Number.EPSILON){const p=1-t;return this._w=p*o+t*this._w,this._x=p*n+t*this._x,this._y=p*s+t*this._y,this._z=p*r+t*this._z,this.normalize(),this}const l=Math.sqrt(c),h=Math.atan2(l,a),u=Math.sin((1-t)*h)/l,f=Math.sin(t*h)/l;return this._w=o*u+this._w*f,this._x=n*u+this._x*f,this._y=s*u+this._y*f,this._z=r*u+this._z*f,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class D{constructor(e=0,t=0,n=0){D.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(wl.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(wl.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(e){const t=this.x,n=this.y,s=this.z,r=e.x,o=e.y,a=e.z,c=e.w,l=2*(o*s-a*n),h=2*(a*t-r*s),u=2*(r*n-o*t);return this.x=t+c*l+o*u-a*h,this.y=n+c*h+a*l-r*u,this.z=s+c*u+r*h-o*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=it(this.x,e.x,t.x),this.y=it(this.y,e.y,t.y),this.z=it(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=it(this.x,e,t),this.y=it(this.y,e,t),this.z=it(this.z,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(it(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,s=e.y,r=e.z,o=t.x,a=t.y,c=t.z;return this.x=s*c-r*a,this.y=r*o-n*c,this.z=n*a-s*o,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Qr.copy(this).projectOnVector(e),this.sub(Qr)}reflect(e){return this.sub(Qr.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(it(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Qr=new D,wl=new wn;class Qe{constructor(e,t,n,s,r,o,a,c,l){Qe.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,c,l)}set(e,t,n,s,r,o,a,c,l){const h=this.elements;return h[0]=e,h[1]=s,h[2]=a,h[3]=t,h[4]=r,h[5]=c,h[6]=n,h[7]=o,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],h=n[4],u=n[7],f=n[2],p=n[5],g=n[8],x=s[0],m=s[3],d=s[6],_=s[1],E=s[4],v=s[7],C=s[2],P=s[5],A=s[8];return r[0]=o*x+a*_+c*C,r[3]=o*m+a*E+c*P,r[6]=o*d+a*v+c*A,r[1]=l*x+h*_+u*C,r[4]=l*m+h*E+u*P,r[7]=l*d+h*v+u*A,r[2]=f*x+p*_+g*C,r[5]=f*m+p*E+g*P,r[8]=f*d+p*v+g*A,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8];return t*o*h-t*a*l-n*r*h+n*a*c+s*r*l-s*o*c}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8],u=h*o-a*l,f=a*c-h*r,p=l*r-o*c,g=t*u+n*f+s*p;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const x=1/g;return e[0]=u*x,e[1]=(s*l-h*n)*x,e[2]=(a*n-s*o)*x,e[3]=f*x,e[4]=(h*t-s*c)*x,e[5]=(s*r-a*t)*x,e[6]=p*x,e[7]=(n*c-l*t)*x,e[8]=(o*t-n*r)*x,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,o,a){const c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*o+l*a)+o+e,-s*l,s*c,-s*(-l*o+c*a)+a+t,0,0,1),this}scale(e,t){return this.premultiply(eo.makeScale(e,t)),this}rotate(e){return this.premultiply(eo.makeRotation(-e)),this}translate(e,t){return this.premultiply(eo.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const eo=new Qe;function oh(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Br(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function sf(){const i=Br("canvas");return i.style.display="block",i}const Tl={};function zs(i){i in Tl||(Tl[i]=!0,console.warn(i))}function rf(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}const Al=new Qe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Cl=new Qe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function of(){const i={enabled:!0,workingColorSpace:os,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===gt&&(s.r=Gn(s.r),s.g=Gn(s.g),s.b=Gn(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===gt&&(s.r=ts(s.r),s.g=ts(s.g),s.b=ts(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===vn?Fr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return zs("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return zs("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[os]:{primaries:e,whitePoint:n,transfer:Fr,toXYZ:Al,fromXYZ:Cl,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:tn},outputColorSpaceConfig:{drawingBufferColorSpace:tn}},[tn]:{primaries:e,whitePoint:n,transfer:gt,toXYZ:Al,fromXYZ:Cl,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:tn}}}),i}const ut=of();function Gn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function ts(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let Di;class af{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Di===void 0&&(Di=Br("canvas")),Di.width=e.width,Di.height=e.height;const s=Di.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=Di}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=Br("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Gn(r[o]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Gn(t[n]/255)*255):t[n]=Gn(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let lf=0;class $a{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:lf++}),this.uuid=Hn(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(to(s[o].image)):r.push(to(s[o]))}else r=to(s);n.url=r}return t||(e.images[this.uuid]=n),n}}function to(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?af.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let cf=0;const no=new D;class kt extends us{constructor(e=kt.DEFAULT_IMAGE,t=kt.DEFAULT_MAPPING,n=yi,s=yi,r=Tn,o=Mi,a=yn,c=Rn,l=kt.DEFAULT_ANISOTROPY,h=vn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:cf++}),this.uuid=Hn(),this.name="",this.source=new $a(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new fe(0,0),this.repeat=new fe(1,1),this.center=new fe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Qe,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(no).x}get height(){return this.source.getSize(no).y}get depth(){return this.source.getSize(no).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const t in e){const n=e[t];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){console.warn(`THREE.Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Zc)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Us:e.x=e.x-Math.floor(e.x);break;case yi:e.x=e.x<0?0:1;break;case Qo:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Us:e.y=e.y-Math.floor(e.y);break;case yi:e.y=e.y<0?0:1;break;case Qo:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}kt.DEFAULT_IMAGE=null;kt.DEFAULT_MAPPING=Zc;kt.DEFAULT_ANISOTROPY=1;class xt{constructor(e=0,t=0,n=0,s=1){xt.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*n+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r;const c=e.elements,l=c[0],h=c[4],u=c[8],f=c[1],p=c[5],g=c[9],x=c[2],m=c[6],d=c[10];if(Math.abs(h-f)<.01&&Math.abs(u-x)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+x)<.1&&Math.abs(g+m)<.1&&Math.abs(l+p+d-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const E=(l+1)/2,v=(p+1)/2,C=(d+1)/2,P=(h+f)/4,A=(u+x)/4,L=(g+m)/4;return E>v&&E>C?E<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(E),s=P/n,r=A/n):v>C?v<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(v),n=P/s,r=L/s):C<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(C),n=A/r,s=L/r),this.set(n,s,r,t),this}let _=Math.sqrt((m-g)*(m-g)+(u-x)*(u-x)+(f-h)*(f-h));return Math.abs(_)<.001&&(_=1),this.x=(m-g)/_,this.y=(u-x)/_,this.z=(f-h)/_,this.w=Math.acos((l+p+d-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=it(this.x,e.x,t.x),this.y=it(this.y,e.y,t.y),this.z=it(this.z,e.z,t.z),this.w=it(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=it(this.x,e,t),this.y=it(this.y,e,t),this.z=it(this.z,e,t),this.w=it(this.w,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(it(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class hf extends us{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Tn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new xt(0,0,e,t),this.scissorTest=!1,this.viewport=new xt(0,0,e,t);const s={width:e,height:t,depth:n.depth},r=new kt(s);this.textures=[];const o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(e={}){const t={minFilter:Tn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isArrayTexture=this.textures[s].image.depth>1;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const s=Object.assign({},e.textures[t].image);this.textures[t].source=new $a(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Ai extends hf{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class ah extends kt{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=on,this.minFilter=on,this.wrapR=yi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class uf extends kt{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=on,this.minFilter=on,this.wrapR=yi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Ri{constructor(e=new D(1/0,1/0,1/0),t=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(dn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(dn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=dn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,dn):dn.fromBufferAttribute(r,o),dn.applyMatrix4(e.matrixWorld),this.expandByPoint(dn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),$s.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),$s.copy(n.boundingBox)),$s.applyMatrix4(e.matrixWorld),this.union($s)}const s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,dn),dn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(ps),Js.subVectors(this.max,ps),Ui.subVectors(e.a,ps),Ni.subVectors(e.b,ps),Fi.subVectors(e.c,ps),Wn.subVectors(Ni,Ui),Xn.subVectors(Fi,Ni),ci.subVectors(Ui,Fi);let t=[0,-Wn.z,Wn.y,0,-Xn.z,Xn.y,0,-ci.z,ci.y,Wn.z,0,-Wn.x,Xn.z,0,-Xn.x,ci.z,0,-ci.x,-Wn.y,Wn.x,0,-Xn.y,Xn.x,0,-ci.y,ci.x,0];return!io(t,Ui,Ni,Fi,Js)||(t=[1,0,0,0,1,0,0,0,1],!io(t,Ui,Ni,Fi,Js))?!1:(Zs.crossVectors(Wn,Xn),t=[Zs.x,Zs.y,Zs.z],io(t,Ui,Ni,Fi,Js))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,dn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(dn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(In[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),In[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),In[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),In[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),In[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),In[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),In[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),In[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(In),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const In=[new D,new D,new D,new D,new D,new D,new D,new D],dn=new D,$s=new Ri,Ui=new D,Ni=new D,Fi=new D,Wn=new D,Xn=new D,ci=new D,ps=new D,Js=new D,Zs=new D,hi=new D;function io(i,e,t,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){hi.fromArray(i,r);const a=s.x*Math.abs(hi.x)+s.y*Math.abs(hi.y)+s.z*Math.abs(hi.z),c=e.dot(hi),l=t.dot(hi),h=n.dot(hi);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>a)return!1}return!0}const ff=new Ri,ms=new D,so=new D;class Pi{constructor(e=new D,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):ff.setFromPoints(e).getCenter(n);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;ms.subVectors(e,this.center);const t=ms.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(ms,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(so.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(ms.copy(e.center).add(so)),this.expandByPoint(ms.copy(e.center).sub(so))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}const Dn=new D,ro=new D,Ks=new D,qn=new D,oo=new D,js=new D,ao=new D;class Ja{constructor(e=new D,t=new D(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Dn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=Dn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Dn.copy(this.origin).addScaledVector(this.direction,t),Dn.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){ro.copy(e).add(t).multiplyScalar(.5),Ks.copy(t).sub(e).normalize(),qn.copy(this.origin).sub(ro);const r=e.distanceTo(t)*.5,o=-this.direction.dot(Ks),a=qn.dot(this.direction),c=-qn.dot(Ks),l=qn.lengthSq(),h=Math.abs(1-o*o);let u,f,p,g;if(h>0)if(u=o*c-a,f=o*a-c,g=r*h,u>=0)if(f>=-g)if(f<=g){const x=1/h;u*=x,f*=x,p=u*(u+o*f+2*a)+f*(o*u+f+2*c)+l}else f=r,u=Math.max(0,-(o*f+a)),p=-u*u+f*(f+2*c)+l;else f=-r,u=Math.max(0,-(o*f+a)),p=-u*u+f*(f+2*c)+l;else f<=-g?(u=Math.max(0,-(-o*r+a)),f=u>0?-r:Math.min(Math.max(-r,-c),r),p=-u*u+f*(f+2*c)+l):f<=g?(u=0,f=Math.min(Math.max(-r,-c),r),p=f*(f+2*c)+l):(u=Math.max(0,-(o*r+a)),f=u>0?r:Math.min(Math.max(-r,-c),r),p=-u*u+f*(f+2*c)+l);else f=o>0?-r:r,u=Math.max(0,-(o*f+a)),p=-u*u+f*(f+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(ro).addScaledVector(Ks,f),p}intersectSphere(e,t){Dn.subVectors(e.center,this.origin);const n=Dn.dot(this.direction),s=Dn.dot(Dn)-n*n,r=e.radius*e.radius;if(s>r)return null;const o=Math.sqrt(r-s),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,o,a,c;const l=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return l>=0?(n=(e.min.x-f.x)*l,s=(e.max.x-f.x)*l):(n=(e.max.x-f.x)*l,s=(e.min.x-f.x)*l),h>=0?(r=(e.min.y-f.y)*h,o=(e.max.y-f.y)*h):(r=(e.max.y-f.y)*h,o=(e.min.y-f.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),u>=0?(a=(e.min.z-f.z)*u,c=(e.max.z-f.z)*u):(a=(e.max.z-f.z)*u,c=(e.min.z-f.z)*u),n>c||a>s)||((a>n||n!==n)&&(n=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,Dn)!==null}intersectTriangle(e,t,n,s,r){oo.subVectors(t,e),js.subVectors(n,e),ao.crossVectors(oo,js);let o=this.direction.dot(ao),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;qn.subVectors(this.origin,e);const c=a*this.direction.dot(js.crossVectors(qn,js));if(c<0)return null;const l=a*this.direction.dot(oo.cross(qn));if(l<0||c+l>o)return null;const h=-a*qn.dot(ao);return h<0?null:this.at(h/o,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class lt{constructor(e,t,n,s,r,o,a,c,l,h,u,f,p,g,x,m){lt.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,c,l,h,u,f,p,g,x,m)}set(e,t,n,s,r,o,a,c,l,h,u,f,p,g,x,m){const d=this.elements;return d[0]=e,d[4]=t,d[8]=n,d[12]=s,d[1]=r,d[5]=o,d[9]=a,d[13]=c,d[2]=l,d[6]=h,d[10]=u,d[14]=f,d[3]=p,d[7]=g,d[11]=x,d[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new lt().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){const t=this.elements,n=e.elements,s=1/Oi.setFromMatrixColumn(e,0).length(),r=1/Oi.setFromMatrixColumn(e,1).length(),o=1/Oi.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,s=e.y,r=e.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){const f=o*h,p=o*u,g=a*h,x=a*u;t[0]=c*h,t[4]=-c*u,t[8]=l,t[1]=p+g*l,t[5]=f-x*l,t[9]=-a*c,t[2]=x-f*l,t[6]=g+p*l,t[10]=o*c}else if(e.order==="YXZ"){const f=c*h,p=c*u,g=l*h,x=l*u;t[0]=f+x*a,t[4]=g*a-p,t[8]=o*l,t[1]=o*u,t[5]=o*h,t[9]=-a,t[2]=p*a-g,t[6]=x+f*a,t[10]=o*c}else if(e.order==="ZXY"){const f=c*h,p=c*u,g=l*h,x=l*u;t[0]=f-x*a,t[4]=-o*u,t[8]=g+p*a,t[1]=p+g*a,t[5]=o*h,t[9]=x-f*a,t[2]=-o*l,t[6]=a,t[10]=o*c}else if(e.order==="ZYX"){const f=o*h,p=o*u,g=a*h,x=a*u;t[0]=c*h,t[4]=g*l-p,t[8]=f*l+x,t[1]=c*u,t[5]=x*l+f,t[9]=p*l-g,t[2]=-l,t[6]=a*c,t[10]=o*c}else if(e.order==="YZX"){const f=o*c,p=o*l,g=a*c,x=a*l;t[0]=c*h,t[4]=x-f*u,t[8]=g*u+p,t[1]=u,t[5]=o*h,t[9]=-a*h,t[2]=-l*h,t[6]=p*u+g,t[10]=f-x*u}else if(e.order==="XZY"){const f=o*c,p=o*l,g=a*c,x=a*l;t[0]=c*h,t[4]=-u,t[8]=l*h,t[1]=f*u+x,t[5]=o*h,t[9]=p*u-g,t[2]=g*u-p,t[6]=a*h,t[10]=x*u+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(df,e,pf)}lookAt(e,t,n){const s=this.elements;return Qt.subVectors(e,t),Qt.lengthSq()===0&&(Qt.z=1),Qt.normalize(),Yn.crossVectors(n,Qt),Yn.lengthSq()===0&&(Math.abs(n.z)===1?Qt.x+=1e-4:Qt.z+=1e-4,Qt.normalize(),Yn.crossVectors(n,Qt)),Yn.normalize(),Qs.crossVectors(Qt,Yn),s[0]=Yn.x,s[4]=Qs.x,s[8]=Qt.x,s[1]=Yn.y,s[5]=Qs.y,s[9]=Qt.y,s[2]=Yn.z,s[6]=Qs.z,s[10]=Qt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],h=n[1],u=n[5],f=n[9],p=n[13],g=n[2],x=n[6],m=n[10],d=n[14],_=n[3],E=n[7],v=n[11],C=n[15],P=s[0],A=s[4],L=s[8],y=s[12],M=s[1],b=s[5],R=s[9],I=s[13],N=s[2],F=s[6],B=s[10],q=s[14],k=s[3],Q=s[7],oe=s[11],me=s[15];return r[0]=o*P+a*M+c*N+l*k,r[4]=o*A+a*b+c*F+l*Q,r[8]=o*L+a*R+c*B+l*oe,r[12]=o*y+a*I+c*q+l*me,r[1]=h*P+u*M+f*N+p*k,r[5]=h*A+u*b+f*F+p*Q,r[9]=h*L+u*R+f*B+p*oe,r[13]=h*y+u*I+f*q+p*me,r[2]=g*P+x*M+m*N+d*k,r[6]=g*A+x*b+m*F+d*Q,r[10]=g*L+x*R+m*B+d*oe,r[14]=g*y+x*I+m*q+d*me,r[3]=_*P+E*M+v*N+C*k,r[7]=_*A+E*b+v*F+C*Q,r[11]=_*L+E*R+v*B+C*oe,r[15]=_*y+E*I+v*q+C*me,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],o=e[1],a=e[5],c=e[9],l=e[13],h=e[2],u=e[6],f=e[10],p=e[14],g=e[3],x=e[7],m=e[11],d=e[15];return g*(+r*c*u-s*l*u-r*a*f+n*l*f+s*a*p-n*c*p)+x*(+t*c*p-t*l*f+r*o*f-s*o*p+s*l*h-r*c*h)+m*(+t*l*u-t*a*p-r*o*u+n*o*p+r*a*h-n*l*h)+d*(-s*a*h-t*c*u+t*a*f+s*o*u-n*o*f+n*c*h)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8],u=e[9],f=e[10],p=e[11],g=e[12],x=e[13],m=e[14],d=e[15],_=u*m*l-x*f*l+x*c*p-a*m*p-u*c*d+a*f*d,E=g*f*l-h*m*l-g*c*p+o*m*p+h*c*d-o*f*d,v=h*x*l-g*u*l+g*a*p-o*x*p-h*a*d+o*u*d,C=g*u*c-h*x*c-g*a*f+o*x*f+h*a*m-o*u*m,P=t*_+n*E+s*v+r*C;if(P===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const A=1/P;return e[0]=_*A,e[1]=(x*f*r-u*m*r-x*s*p+n*m*p+u*s*d-n*f*d)*A,e[2]=(a*m*r-x*c*r+x*s*l-n*m*l-a*s*d+n*c*d)*A,e[3]=(u*c*r-a*f*r-u*s*l+n*f*l+a*s*p-n*c*p)*A,e[4]=E*A,e[5]=(h*m*r-g*f*r+g*s*p-t*m*p-h*s*d+t*f*d)*A,e[6]=(g*c*r-o*m*r-g*s*l+t*m*l+o*s*d-t*c*d)*A,e[7]=(o*f*r-h*c*r+h*s*l-t*f*l-o*s*p+t*c*p)*A,e[8]=v*A,e[9]=(g*u*r-h*x*r-g*n*p+t*x*p+h*n*d-t*u*d)*A,e[10]=(o*x*r-g*a*r+g*n*l-t*x*l-o*n*d+t*a*d)*A,e[11]=(h*a*r-o*u*r-h*n*l+t*u*l+o*n*p-t*a*p)*A,e[12]=C*A,e[13]=(h*x*s-g*u*s+g*n*f-t*x*f-h*n*m+t*u*m)*A,e[14]=(g*a*s-o*x*s-g*n*c+t*x*c+o*n*m-t*a*m)*A,e[15]=(o*u*s-h*a*s+h*n*c-t*u*c-o*n*f+t*a*f)*A,this}scale(e){const t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),s=Math.sin(t),r=1-n,o=e.x,a=e.y,c=e.z,l=r*o,h=r*a;return this.set(l*o+n,l*a-s*c,l*c+s*a,0,l*a+s*c,h*a+n,h*c-s*o,0,l*c-s*a,h*c+s*o,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,o){return this.set(1,n,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){const s=this.elements,r=t._x,o=t._y,a=t._z,c=t._w,l=r+r,h=o+o,u=a+a,f=r*l,p=r*h,g=r*u,x=o*h,m=o*u,d=a*u,_=c*l,E=c*h,v=c*u,C=n.x,P=n.y,A=n.z;return s[0]=(1-(x+d))*C,s[1]=(p+v)*C,s[2]=(g-E)*C,s[3]=0,s[4]=(p-v)*P,s[5]=(1-(f+d))*P,s[6]=(m+_)*P,s[7]=0,s[8]=(g+E)*A,s[9]=(m-_)*A,s[10]=(1-(f+x))*A,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){const s=this.elements;let r=Oi.set(s[0],s[1],s[2]).length();const o=Oi.set(s[4],s[5],s[6]).length(),a=Oi.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],pn.copy(this);const l=1/r,h=1/o,u=1/a;return pn.elements[0]*=l,pn.elements[1]*=l,pn.elements[2]*=l,pn.elements[4]*=h,pn.elements[5]*=h,pn.elements[6]*=h,pn.elements[8]*=u,pn.elements[9]*=u,pn.elements[10]*=u,t.setFromRotationMatrix(pn),n.x=r,n.y=o,n.z=a,this}makePerspective(e,t,n,s,r,o,a=Cn,c=!1){const l=this.elements,h=2*r/(t-e),u=2*r/(n-s),f=(t+e)/(t-e),p=(n+s)/(n-s);let g,x;if(c)g=r/(o-r),x=o*r/(o-r);else if(a===Cn)g=-(o+r)/(o-r),x=-2*o*r/(o-r);else if(a===Or)g=-o/(o-r),x=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=h,l[4]=0,l[8]=f,l[12]=0,l[1]=0,l[5]=u,l[9]=p,l[13]=0,l[2]=0,l[6]=0,l[10]=g,l[14]=x,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,s,r,o,a=Cn,c=!1){const l=this.elements,h=2/(t-e),u=2/(n-s),f=-(t+e)/(t-e),p=-(n+s)/(n-s);let g,x;if(c)g=1/(o-r),x=o/(o-r);else if(a===Cn)g=-2/(o-r),x=-(o+r)/(o-r);else if(a===Or)g=-1/(o-r),x=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=h,l[4]=0,l[8]=0,l[12]=f,l[1]=0,l[5]=u,l[9]=0,l[13]=p,l[2]=0,l[6]=0,l[10]=g,l[14]=x,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}}const Oi=new D,pn=new lt,df=new D(0,0,0),pf=new D(1,1,1),Yn=new D,Qs=new D,Qt=new D,Rl=new lt,Pl=new wn;class Xt{constructor(e=0,t=0,n=0,s=Xt.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const s=e.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],h=s[9],u=s[2],f=s[6],p=s[10];switch(t){case"XYZ":this._y=Math.asin(it(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,l),this._z=0);break;case"YXZ":this._x=Math.asin(-it(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,p),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(it(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,p),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-it(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,p),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(it(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,p));break;case"XZY":this._z=Math.asin(-it(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Rl.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Rl,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Pl.setFromEuler(this),this.setFromQuaternion(Pl,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Xt.DEFAULT_ORDER="XYZ";class lh{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let mf=0;const Ll=new D,Bi=new wn,Un=new lt,er=new D,gs=new D,gf=new D,_f=new wn,Il=new D(1,0,0),Dl=new D(0,1,0),Ul=new D(0,0,1),Nl={type:"added"},xf={type:"removed"},zi={type:"childadded",child:null},lo={type:"childremoved",child:null};class Lt extends us{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:mf++}),this.uuid=Hn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Lt.DEFAULT_UP.clone();const e=new D,t=new Xt,n=new wn,s=new D(1,1,1);function r(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new lt},normalMatrix:{value:new Qe}}),this.matrix=new lt,this.matrixWorld=new lt,this.matrixAutoUpdate=Lt.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Lt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new lh,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Bi.setFromAxisAngle(e,t),this.quaternion.multiply(Bi),this}rotateOnWorldAxis(e,t){return Bi.setFromAxisAngle(e,t),this.quaternion.premultiply(Bi),this}rotateX(e){return this.rotateOnAxis(Il,e)}rotateY(e){return this.rotateOnAxis(Dl,e)}rotateZ(e){return this.rotateOnAxis(Ul,e)}translateOnAxis(e,t){return Ll.copy(e).applyQuaternion(this.quaternion),this.position.add(Ll.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Il,e)}translateY(e){return this.translateOnAxis(Dl,e)}translateZ(e){return this.translateOnAxis(Ul,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Un.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?er.copy(e):er.set(e,t,n);const s=this.parent;this.updateWorldMatrix(!0,!1),gs.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Un.lookAt(gs,er,this.up):Un.lookAt(er,gs,this.up),this.quaternion.setFromRotationMatrix(Un),s&&(Un.extractRotation(s.matrixWorld),Bi.setFromRotationMatrix(Un),this.quaternion.premultiply(Bi.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Nl),zi.child=e,this.dispatchEvent(zi),zi.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(xf),lo.child=e,this.dispatchEvent(lo),lo.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Un.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Un.multiply(e.parent.matrixWorld)),e.applyMatrix4(Un),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Nl),zi.child=e,this.dispatchEvent(zi),zi.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){const o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(gs,e,gf),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(gs,_f,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){const n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const c=a.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){const u=c[l];r(e.shapes,u)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(e.materials,this.material[c]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){const c=this.animations[a];s.animations.push(r(e.animations,c))}}if(t){const a=o(e.geometries),c=o(e.materials),l=o(e.textures),h=o(e.images),u=o(e.shapes),f=o(e.skeletons),p=o(e.animations),g=o(e.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),p.length>0&&(n.animations=p),g.length>0&&(n.nodes=g)}return n.object=s,n;function o(a){const c=[];for(const l in a){const h=a[l];delete h.metadata,c.push(h)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const s=e.children[n];this.add(s.clone())}return this}}Lt.DEFAULT_UP=new D(0,1,0);Lt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Lt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const mn=new D,Nn=new D,co=new D,Fn=new D,ki=new D,Hi=new D,Fl=new D,ho=new D,uo=new D,fo=new D,po=new xt,mo=new xt,go=new xt;class sn{constructor(e=new D,t=new D,n=new D){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),mn.subVectors(e,t),s.cross(mn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){mn.subVectors(s,t),Nn.subVectors(n,t),co.subVectors(e,t);const o=mn.dot(mn),a=mn.dot(Nn),c=mn.dot(co),l=Nn.dot(Nn),h=Nn.dot(co),u=o*l-a*a;if(u===0)return r.set(0,0,0),null;const f=1/u,p=(l*c-a*h)*f,g=(o*h-a*c)*f;return r.set(1-p-g,g,p)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,Fn)===null?!1:Fn.x>=0&&Fn.y>=0&&Fn.x+Fn.y<=1}static getInterpolation(e,t,n,s,r,o,a,c){return this.getBarycoord(e,t,n,s,Fn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Fn.x),c.addScaledVector(o,Fn.y),c.addScaledVector(a,Fn.z),c)}static getInterpolatedAttribute(e,t,n,s,r,o){return po.setScalar(0),mo.setScalar(0),go.setScalar(0),po.fromBufferAttribute(e,t),mo.fromBufferAttribute(e,n),go.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(po,r.x),o.addScaledVector(mo,r.y),o.addScaledVector(go,r.z),o}static isFrontFacing(e,t,n,s){return mn.subVectors(n,t),Nn.subVectors(e,t),mn.cross(Nn).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return mn.subVectors(this.c,this.b),Nn.subVectors(this.a,this.b),mn.cross(Nn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return sn.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return sn.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return sn.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return sn.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return sn.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,s=this.b,r=this.c;let o,a;ki.subVectors(s,n),Hi.subVectors(r,n),ho.subVectors(e,n);const c=ki.dot(ho),l=Hi.dot(ho);if(c<=0&&l<=0)return t.copy(n);uo.subVectors(e,s);const h=ki.dot(uo),u=Hi.dot(uo);if(h>=0&&u<=h)return t.copy(s);const f=c*u-h*l;if(f<=0&&c>=0&&h<=0)return o=c/(c-h),t.copy(n).addScaledVector(ki,o);fo.subVectors(e,r);const p=ki.dot(fo),g=Hi.dot(fo);if(g>=0&&p<=g)return t.copy(r);const x=p*l-c*g;if(x<=0&&l>=0&&g<=0)return a=l/(l-g),t.copy(n).addScaledVector(Hi,a);const m=h*g-p*u;if(m<=0&&u-h>=0&&p-g>=0)return Fl.subVectors(r,s),a=(u-h)/(u-h+(p-g)),t.copy(s).addScaledVector(Fl,a);const d=1/(m+x+f);return o=x*d,a=f*d,t.copy(n).addScaledVector(ki,o).addScaledVector(Hi,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}const ch={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},$n={h:0,s:0,l:0},tr={h:0,s:0,l:0};function _o(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}class Ne{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=tn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,ut.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=ut.workingColorSpace){return this.r=e,this.g=t,this.b=n,ut.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=ut.workingColorSpace){if(e=nf(e,1),t=it(t,0,1),n=it(n,0,1),t===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+t):n+t-n*t,o=2*n-r;this.r=_o(o,r,e+1/3),this.g=_o(o,r,e),this.b=_o(o,r,e-1/3)}return ut.colorSpaceToWorking(this,s),this}setStyle(e,t=tn){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=tn){const n=ch[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Gn(e.r),this.g=Gn(e.g),this.b=Gn(e.b),this}copyLinearToSRGB(e){return this.r=ts(e.r),this.g=ts(e.g),this.b=ts(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=tn){return ut.workingToColorSpace(Ft.copy(this),e),Math.round(it(Ft.r*255,0,255))*65536+Math.round(it(Ft.g*255,0,255))*256+Math.round(it(Ft.b*255,0,255))}getHexString(e=tn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=ut.workingColorSpace){ut.workingToColorSpace(Ft.copy(this),t);const n=Ft.r,s=Ft.g,r=Ft.b,o=Math.max(n,s,r),a=Math.min(n,s,r);let c,l;const h=(a+o)/2;if(a===o)c=0,l=0;else{const u=o-a;switch(l=h<=.5?u/(o+a):u/(2-o-a),o){case n:c=(s-r)/u+(s<r?6:0);break;case s:c=(r-n)/u+2;break;case r:c=(n-s)/u+4;break}c/=6}return e.h=c,e.s=l,e.l=h,e}getRGB(e,t=ut.workingColorSpace){return ut.workingToColorSpace(Ft.copy(this),t),e.r=Ft.r,e.g=Ft.g,e.b=Ft.b,e}getStyle(e=tn){ut.workingToColorSpace(Ft.copy(this),e);const t=Ft.r,n=Ft.g,s=Ft.b;return e!==tn?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL($n),this.setHSL($n.h+e,$n.s+t,$n.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL($n),e.getHSL(tr);const n=jr($n.h,tr.h,t),s=jr($n.s,tr.s,t),r=jr($n.l,tr.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Ft=new Ne;Ne.NAMES=ch;let vf=0;class ri extends us{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:vf++}),this.uuid=Hn(),this.name="",this.type="Material",this.blending=es,this.side=ii,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Vo,this.blendDst=Wo,this.blendEquation=_i,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ne(0,0,0),this.blendAlpha=0,this.depthFunc=is,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=El,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ii,this.stencilZFail=Ii,this.stencilZPass=Ii,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==es&&(n.blending=this.blending),this.side!==ii&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Vo&&(n.blendSrc=this.blendSrc),this.blendDst!==Wo&&(n.blendDst=this.blendDst),this.blendEquation!==_i&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==is&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==El&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ii&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Ii&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Ii&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){const o=[];for(const a in r){const c=r[a];delete c.metadata,o.push(c)}return o}if(t){const r=s(e.textures),o=s(e.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}class nt extends ri{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ne(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Xt,this.combine=$c,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const Rt=new D,nr=new fe;let yf=0;class Yt{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:yf++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Ca,this.updateRanges=[],this.gpuType=An,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)nr.fromBufferAttribute(this,t),nr.applyMatrix3(e),this.setXY(t,nr.x,nr.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Rt.fromBufferAttribute(this,t),Rt.applyMatrix3(e),this.setXYZ(t,Rt.x,Rt.y,Rt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Rt.fromBufferAttribute(this,t),Rt.applyMatrix4(e),this.setXYZ(t,Rt.x,Rt.y,Rt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Rt.fromBufferAttribute(this,t),Rt.applyNormalMatrix(e),this.setXYZ(t,Rt.x,Rt.y,Rt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Rt.fromBufferAttribute(this,t),Rt.transformDirection(e),this.setXYZ(t,Rt.x,Rt.y,Rt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=bn(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=_t(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=bn(t,this.array)),t}setX(e,t){return this.normalized&&(t=_t(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=bn(t,this.array)),t}setY(e,t){return this.normalized&&(t=_t(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=bn(t,this.array)),t}setZ(e,t){return this.normalized&&(t=_t(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=bn(t,this.array)),t}setW(e,t){return this.normalized&&(t=_t(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=_t(t,this.array),n=_t(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=_t(t,this.array),n=_t(n,this.array),s=_t(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=_t(t,this.array),n=_t(n,this.array),s=_t(s,this.array),r=_t(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Ca&&(e.usage=this.usage),e}}class hh extends Yt{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class uh extends Yt{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class dt extends Yt{constructor(e,t,n){super(new Float32Array(e),t,n)}}let Mf=0;const cn=new lt,xo=new Lt,Gi=new D,en=new Ri,_s=new Ri,Ut=new D;class At extends us{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Mf++}),this.uuid=Hn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(oh(e)?uh:hh)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Qe().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return cn.makeRotationFromQuaternion(e),this.applyMatrix4(cn),this}rotateX(e){return cn.makeRotationX(e),this.applyMatrix4(cn),this}rotateY(e){return cn.makeRotationY(e),this.applyMatrix4(cn),this}rotateZ(e){return cn.makeRotationZ(e),this.applyMatrix4(cn),this}translate(e,t,n){return cn.makeTranslation(e,t,n),this.applyMatrix4(cn),this}scale(e,t,n){return cn.makeScale(e,t,n),this.applyMatrix4(cn),this}lookAt(e){return xo.lookAt(e),xo.updateMatrix(),this.applyMatrix4(xo.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Gi).negate(),this.translate(Gi.x,Gi.y,Gi.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const n=[];for(let s=0,r=e.length;s<r;s++){const o=e[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new dt(n,3))}else{const n=Math.min(e.length,t.count);for(let s=0;s<n;s++){const r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ri);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){const r=t[n];en.setFromBufferAttribute(r),this.morphTargetsRelative?(Ut.addVectors(this.boundingBox.min,en.min),this.boundingBox.expandByPoint(Ut),Ut.addVectors(this.boundingBox.max,en.max),this.boundingBox.expandByPoint(Ut)):(this.boundingBox.expandByPoint(en.min),this.boundingBox.expandByPoint(en.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Pi);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new D,1/0);return}if(e){const n=this.boundingSphere.center;if(en.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){const a=t[r];_s.setFromBufferAttribute(a),this.morphTargetsRelative?(Ut.addVectors(en.min,_s.min),en.expandByPoint(Ut),Ut.addVectors(en.max,_s.max),en.expandByPoint(Ut)):(en.expandByPoint(_s.min),en.expandByPoint(_s.max))}en.getCenter(n);let s=0;for(let r=0,o=e.count;r<o;r++)Ut.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(Ut));if(t)for(let r=0,o=t.length;r<o;r++){const a=t[r],c=this.morphTargetsRelative;for(let l=0,h=a.count;l<h;l++)Ut.fromBufferAttribute(a,l),c&&(Gi.fromBufferAttribute(e,l),Ut.add(Gi)),s=Math.max(s,n.distanceToSquared(Ut))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Yt(new Float32Array(4*n.count),4));const o=this.getAttribute("tangent"),a=[],c=[];for(let L=0;L<n.count;L++)a[L]=new D,c[L]=new D;const l=new D,h=new D,u=new D,f=new fe,p=new fe,g=new fe,x=new D,m=new D;function d(L,y,M){l.fromBufferAttribute(n,L),h.fromBufferAttribute(n,y),u.fromBufferAttribute(n,M),f.fromBufferAttribute(r,L),p.fromBufferAttribute(r,y),g.fromBufferAttribute(r,M),h.sub(l),u.sub(l),p.sub(f),g.sub(f);const b=1/(p.x*g.y-g.x*p.y);isFinite(b)&&(x.copy(h).multiplyScalar(g.y).addScaledVector(u,-p.y).multiplyScalar(b),m.copy(u).multiplyScalar(p.x).addScaledVector(h,-g.x).multiplyScalar(b),a[L].add(x),a[y].add(x),a[M].add(x),c[L].add(m),c[y].add(m),c[M].add(m))}let _=this.groups;_.length===0&&(_=[{start:0,count:e.count}]);for(let L=0,y=_.length;L<y;++L){const M=_[L],b=M.start,R=M.count;for(let I=b,N=b+R;I<N;I+=3)d(e.getX(I+0),e.getX(I+1),e.getX(I+2))}const E=new D,v=new D,C=new D,P=new D;function A(L){C.fromBufferAttribute(s,L),P.copy(C);const y=a[L];E.copy(y),E.sub(C.multiplyScalar(C.dot(y))).normalize(),v.crossVectors(P,y);const b=v.dot(c[L])<0?-1:1;o.setXYZW(L,E.x,E.y,E.z,b)}for(let L=0,y=_.length;L<y;++L){const M=_[L],b=M.start,R=M.count;for(let I=b,N=b+R;I<N;I+=3)A(e.getX(I+0)),A(e.getX(I+1)),A(e.getX(I+2))}}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Yt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let f=0,p=n.count;f<p;f++)n.setXYZ(f,0,0,0);const s=new D,r=new D,o=new D,a=new D,c=new D,l=new D,h=new D,u=new D;if(e)for(let f=0,p=e.count;f<p;f+=3){const g=e.getX(f+0),x=e.getX(f+1),m=e.getX(f+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,x),o.fromBufferAttribute(t,m),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),a.fromBufferAttribute(n,g),c.fromBufferAttribute(n,x),l.fromBufferAttribute(n,m),a.add(h),c.add(h),l.add(h),n.setXYZ(g,a.x,a.y,a.z),n.setXYZ(x,c.x,c.y,c.z),n.setXYZ(m,l.x,l.y,l.z)}else for(let f=0,p=t.count;f<p;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),o.fromBufferAttribute(t,f+2),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Ut.fromBufferAttribute(e,t),Ut.normalize(),e.setXYZ(t,Ut.x,Ut.y,Ut.z)}toNonIndexed(){function e(a,c){const l=a.array,h=a.itemSize,u=a.normalized,f=new l.constructor(c.length*h);let p=0,g=0;for(let x=0,m=c.length;x<m;x++){a.isInterleavedBufferAttribute?p=c[x]*a.data.stride+a.offset:p=c[x]*h;for(let d=0;d<h;d++)f[g++]=l[p++]}return new Yt(f,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new At,n=this.index.array,s=this.attributes;for(const a in s){const c=s[a],l=e(c,n);t.setAttribute(a,l)}const r=this.morphAttributes;for(const a in r){const c=[],l=r[a];for(let h=0,u=l.length;h<u;h++){const f=l[h],p=e(f,n);c.push(p)}t.morphAttributes[a]=c}t.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let a=0,c=o.length;a<c;a++){const l=o[a];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const c in n){const l=n[c];e.data.attributes[c]=l.toJSON(e.data)}const s={};let r=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],h=[];for(let u=0,f=l.length;u<f;u++){const p=l[u];h.push(p.toJSON(e.data))}h.length>0&&(s[c]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));const a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone());const s=e.attributes;for(const l in s){const h=s[l];this.setAttribute(l,h.clone(t))}const r=e.morphAttributes;for(const l in r){const h=[],u=r[l];for(let f=0,p=u.length;f<p;f++)h.push(u[f].clone(t));this.morphAttributes[l]=h}this.morphTargetsRelative=e.morphTargetsRelative;const o=e.groups;for(let l=0,h=o.length;l<h;l++){const u=o[l];this.addGroup(u.start,u.count,u.materialIndex)}const a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());const c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Ol=new lt,ui=new Ja,ir=new Pi,Bl=new D,sr=new D,rr=new D,or=new D,vo=new D,ar=new D,zl=new D,lr=new D;class Re extends Lt{constructor(e=new At,t=new nt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){const n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(s,e);const a=this.morphTargetInfluences;if(r&&a){ar.set(0,0,0);for(let c=0,l=r.length;c<l;c++){const h=a[c],u=r[c];h!==0&&(vo.fromBufferAttribute(u,e),o?ar.addScaledVector(vo,h):ar.addScaledVector(vo.sub(t),h))}t.add(ar)}return t}raycast(e,t){const n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ir.copy(n.boundingSphere),ir.applyMatrix4(r),ui.copy(e.ray).recast(e.near),!(ir.containsPoint(ui.origin)===!1&&(ui.intersectSphere(ir,Bl)===null||ui.origin.distanceToSquared(Bl)>(e.far-e.near)**2))&&(Ol.copy(r).invert(),ui.copy(e.ray).applyMatrix4(Ol),!(n.boundingBox!==null&&ui.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,ui)))}_computeIntersections(e,t,n){let s;const r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,p=r.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,x=f.length;g<x;g++){const m=f[g],d=o[m.materialIndex],_=Math.max(m.start,p.start),E=Math.min(a.count,Math.min(m.start+m.count,p.start+p.count));for(let v=_,C=E;v<C;v+=3){const P=a.getX(v),A=a.getX(v+1),L=a.getX(v+2);s=cr(this,d,e,n,l,h,u,P,A,L),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{const g=Math.max(0,p.start),x=Math.min(a.count,p.start+p.count);for(let m=g,d=x;m<d;m+=3){const _=a.getX(m),E=a.getX(m+1),v=a.getX(m+2);s=cr(this,o,e,n,l,h,u,_,E,v),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let g=0,x=f.length;g<x;g++){const m=f[g],d=o[m.materialIndex],_=Math.max(m.start,p.start),E=Math.min(c.count,Math.min(m.start+m.count,p.start+p.count));for(let v=_,C=E;v<C;v+=3){const P=v,A=v+1,L=v+2;s=cr(this,d,e,n,l,h,u,P,A,L),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{const g=Math.max(0,p.start),x=Math.min(c.count,p.start+p.count);for(let m=g,d=x;m<d;m+=3){const _=m,E=m+1,v=m+2;s=cr(this,o,e,n,l,h,u,_,E,v),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}}function Sf(i,e,t,n,s,r,o,a){let c;if(e.side===qt?c=n.intersectTriangle(o,r,s,!0,a):c=n.intersectTriangle(s,r,o,e.side===ii,a),c===null)return null;lr.copy(a),lr.applyMatrix4(i.matrixWorld);const l=t.ray.origin.distanceTo(lr);return l<t.near||l>t.far?null:{distance:l,point:lr.clone(),object:i}}function cr(i,e,t,n,s,r,o,a,c,l){i.getVertexPosition(a,sr),i.getVertexPosition(c,rr),i.getVertexPosition(l,or);const h=Sf(i,e,t,n,sr,rr,or,zl);if(h){const u=new D;sn.getBarycoord(zl,sr,rr,or,u),s&&(h.uv=sn.getInterpolatedAttribute(s,a,c,l,u,new fe)),r&&(h.uv1=sn.getInterpolatedAttribute(r,a,c,l,u,new fe)),o&&(h.normal=sn.getInterpolatedAttribute(o,a,c,l,u,new D),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const f={a,b:c,c:l,normal:new D,materialIndex:0};sn.getNormal(sr,rr,or,f.normal),h.face=f,h.barycoord=u}return h}class oi extends At{constructor(e=1,t=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};const a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);const c=[],l=[],h=[],u=[];let f=0,p=0;g("z","y","x",-1,-1,n,t,e,o,r,0),g("z","y","x",1,-1,n,t,-e,o,r,1),g("x","z","y",1,1,e,n,t,s,o,2),g("x","z","y",1,-1,e,n,-t,s,o,3),g("x","y","z",1,-1,e,t,n,s,r,4),g("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new dt(l,3)),this.setAttribute("normal",new dt(h,3)),this.setAttribute("uv",new dt(u,2));function g(x,m,d,_,E,v,C,P,A,L,y){const M=v/A,b=C/L,R=v/2,I=C/2,N=P/2,F=A+1,B=L+1;let q=0,k=0;const Q=new D;for(let oe=0;oe<B;oe++){const me=oe*b-I;for(let Fe=0;Fe<F;Fe++){const Ye=Fe*M-R;Q[x]=Ye*_,Q[m]=me*E,Q[d]=N,l.push(Q.x,Q.y,Q.z),Q[x]=0,Q[m]=0,Q[d]=P>0?1:-1,h.push(Q.x,Q.y,Q.z),u.push(Fe/A),u.push(1-oe/L),q+=1}}for(let oe=0;oe<L;oe++)for(let me=0;me<A;me++){const Fe=f+me+F*oe,Ye=f+me+F*(oe+1),je=f+(me+1)+F*(oe+1),$e=f+(me+1)+F*oe;c.push(Fe,Ye,$e),c.push(Ye,je,$e),k+=6}a.addGroup(p,k,y),p+=k,f+=q}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new oi(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}function as(i){const e={};for(const t in i){e[t]={};for(const n in i[t]){const s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function Vt(i){const e={};for(let t=0;t<i.length;t++){const n=as(i[t]);for(const s in n)e[s]=n[s]}return e}function Ef(i){const e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function fh(i){const e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:ut.workingColorSpace}const bf={clone:as,merge:Vt};var wf=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Tf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class si extends ri{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=wf,this.fragmentShader=Tf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=as(e.uniforms),this.uniformsGroups=Ef(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const s in this.uniforms){const o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}}class dh extends Lt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new lt,this.projectionMatrix=new lt,this.projectionMatrixInverse=new lt,this.coordinateSystem=Cn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const Jn=new D,kl=new fe,Hl=new fe;class Jt extends dh{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=Ra*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(Ir*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Ra*2*Math.atan(Math.tan(Ir*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Jn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Jn.x,Jn.y).multiplyScalar(-e/Jn.z),Jn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Jn.x,Jn.y).multiplyScalar(-e/Jn.z)}getViewSize(e,t){return this.getViewBounds(e,kl,Hl),t.subVectors(Hl,kl)}setViewOffset(e,t,n,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(Ir*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s;const o=this.view;if(this.view!==null&&this.view.enabled){const c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,t-=o.offsetY*n/l,s*=o.width/c,n*=o.height/l}const a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}const Vi=-90,Wi=1;class Af extends Lt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new Jt(Vi,Wi,e,t);s.layers=this.layers,this.add(s);const r=new Jt(Vi,Wi,e,t);r.layers=this.layers,this.add(r);const o=new Jt(Vi,Wi,e,t);o.layers=this.layers,this.add(o);const a=new Jt(Vi,Wi,e,t);a.layers=this.layers,this.add(a);const c=new Jt(Vi,Wi,e,t);c.layers=this.layers,this.add(c);const l=new Jt(Vi,Wi,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,s,r,o,a,c]=t;for(const l of t)this.remove(l);if(e===Cn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===Or)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,o,a,c,l,h]=this.children,u=e.getRenderTarget(),f=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;const x=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,r),e.setRenderTarget(n,1,s),e.render(t,o),e.setRenderTarget(n,2,s),e.render(t,a),e.setRenderTarget(n,3,s),e.render(t,c),e.setRenderTarget(n,4,s),e.render(t,l),n.texture.generateMipmaps=x,e.setRenderTarget(n,5,s),e.render(t,h),e.setRenderTarget(u,f,p),e.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class ph extends kt{constructor(e=[],t=ss,n,s,r,o,a,c,l,h){super(e,t,n,s,r,o,a,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class Cf extends Ai{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new ph(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new oi(5,5,5),r=new si({name:"CubemapFromEquirect",uniforms:as(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:qt,blending:ei});r.uniforms.tEquirect.value=t;const o=new Re(s,r),a=t.minFilter;return t.minFilter===Mi&&(t.minFilter=Tn),new Af(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){const r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,s);e.setRenderTarget(r)}}class zt extends Lt{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Rf={type:"move"};class yo{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new zt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new zt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new D,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new D),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new zt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new D,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new D),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,o=null;const a=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){o=!0;for(const x of e.hand.values()){const m=t.getJointPose(x,n),d=this._getHandJoint(l,x);m!==null&&(d.matrix.fromArray(m.transform.matrix),d.matrix.decompose(d.position,d.rotation,d.scale),d.matrixWorldNeedsUpdate=!0,d.jointRadius=m.radius),d.visible=m!==null}const h=l.joints["index-finger-tip"],u=l.joints["thumb-tip"],f=h.position.distanceTo(u.position),p=.02,g=.005;l.inputState.pinching&&f>p+g?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&f<=p-g&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Rf)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new zt;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}class Za{constructor(e,t=1,n=1e3){this.isFog=!0,this.name="",this.color=new Ne(e),this.near=t,this.far=n}clone(){return new Za(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class Pf extends Lt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Xt,this.environmentIntensity=1,this.environmentRotation=new Xt,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}}class Lf{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Ca,this.updateRanges=[],this.version=0,this.uuid=Hn()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Hn()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Hn()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const Gt=new D;class zr{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Gt.fromBufferAttribute(this,t),Gt.applyMatrix4(e),this.setXYZ(t,Gt.x,Gt.y,Gt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Gt.fromBufferAttribute(this,t),Gt.applyNormalMatrix(e),this.setXYZ(t,Gt.x,Gt.y,Gt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Gt.fromBufferAttribute(this,t),Gt.transformDirection(e),this.setXYZ(t,Gt.x,Gt.y,Gt.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=bn(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=_t(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=_t(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=_t(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=_t(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=_t(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=bn(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=bn(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=bn(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=bn(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=_t(t,this.array),n=_t(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=_t(t,this.array),n=_t(n,this.array),s=_t(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=_t(t,this.array),n=_t(n,this.array),s=_t(s,this.array),r=_t(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new Yt(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new zr(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}class Kn extends ri{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Ne(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}let Xi;const xs=new D,qi=new D,Yi=new D,$i=new fe,vs=new fe,mh=new lt,hr=new D,ys=new D,ur=new D,Gl=new fe,Mo=new fe,Vl=new fe;class Si extends Lt{constructor(e=new Kn){if(super(),this.isSprite=!0,this.type="Sprite",Xi===void 0){Xi=new At;const t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Lf(t,5);Xi.setIndex([0,1,2,0,2,3]),Xi.setAttribute("position",new zr(n,3,0,!1)),Xi.setAttribute("uv",new zr(n,2,3,!1))}this.geometry=Xi,this.material=e,this.center=new fe(.5,.5),this.count=1}raycast(e,t){e.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),qi.setFromMatrixScale(this.matrixWorld),mh.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),Yi.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&qi.multiplyScalar(-Yi.z);const n=this.material.rotation;let s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));const o=this.center;fr(hr.set(-.5,-.5,0),Yi,o,qi,s,r),fr(ys.set(.5,-.5,0),Yi,o,qi,s,r),fr(ur.set(.5,.5,0),Yi,o,qi,s,r),Gl.set(0,0),Mo.set(1,0),Vl.set(1,1);let a=e.ray.intersectTriangle(hr,ys,ur,!1,xs);if(a===null&&(fr(ys.set(-.5,.5,0),Yi,o,qi,s,r),Mo.set(0,1),a=e.ray.intersectTriangle(hr,ur,ys,!1,xs),a===null))return;const c=e.ray.origin.distanceTo(xs);c<e.near||c>e.far||t.push({distance:c,point:xs.clone(),uv:sn.getInterpolation(xs,hr,ys,ur,Gl,Mo,Vl,new fe),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}}function fr(i,e,t,n,s,r){$i.subVectors(i,t).addScalar(.5).multiply(n),s!==void 0?(vs.x=r*$i.x-s*$i.y,vs.y=s*$i.x+r*$i.y):vs.copy($i),i.copy(e),i.x+=vs.x,i.y+=vs.y,i.applyMatrix4(mh)}class If extends kt{constructor(e=null,t=1,n=1,s,r,o,a,c,l=on,h=on,u,f){super(null,o,a,c,l,h,s,r,u,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Wl extends Yt{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const Ji=new lt,Xl=new lt,dr=[],ql=new Ri,Df=new lt,Ms=new Re,Ss=new Pi;class ft extends Re{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Wl(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Df)}computeBoundingBox(){const e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Ri),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Ji),ql.copy(e.boundingBox).applyMatrix4(Ji),this.boundingBox.union(ql)}computeBoundingSphere(){const e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Pi),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Ji),Ss.copy(e.boundingSphere).applyMatrix4(Ji),this.boundingSphere.union(Ss)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){const n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=e*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(e,t){const n=this.matrixWorld,s=this.count;if(Ms.geometry=this.geometry,Ms.material=this.material,Ms.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ss.copy(this.boundingSphere),Ss.applyMatrix4(n),e.ray.intersectsSphere(Ss)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Ji),Xl.multiplyMatrices(n,Ji),Ms.matrixWorld=Xl,Ms.raycast(e,dr);for(let o=0,a=dr.length;o<a;o++){const c=dr[o];c.instanceId=r,c.object=this,t.push(c)}dr.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Wl(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){const n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new If(new Float32Array(s*this.count),s,this.count,Wa,An));const r=this.morphTexture.source.data.data;let o=0;for(let l=0;l<n.length;l++)o+=n[l];const a=this.geometry.morphTargetsRelative?1:1-o,c=s*e;r[c]=a,r.set(n,c+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const So=new D,Uf=new D,Nf=new Qe;class mi{constructor(e=new D(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const s=So.subVectors(n,t).cross(Uf.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){const n=e.delta(So),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||Nf.getNormalMatrix(e),s=this.coplanarPoint(So).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const fi=new Pi,Ff=new fe(.5,.5),pr=new D;class Ka{constructor(e=new mi,t=new mi,n=new mi,s=new mi,r=new mi,o=new mi){this.planes=[e,t,n,s,r,o]}set(e,t,n,s,r,o){const a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Cn,n=!1){const s=this.planes,r=e.elements,o=r[0],a=r[1],c=r[2],l=r[3],h=r[4],u=r[5],f=r[6],p=r[7],g=r[8],x=r[9],m=r[10],d=r[11],_=r[12],E=r[13],v=r[14],C=r[15];if(s[0].setComponents(l-o,p-h,d-g,C-_).normalize(),s[1].setComponents(l+o,p+h,d+g,C+_).normalize(),s[2].setComponents(l+a,p+u,d+x,C+E).normalize(),s[3].setComponents(l-a,p-u,d-x,C-E).normalize(),n)s[4].setComponents(c,f,m,v).normalize(),s[5].setComponents(l-c,p-f,d-m,C-v).normalize();else if(s[4].setComponents(l-c,p-f,d-m,C-v).normalize(),t===Cn)s[5].setComponents(l+c,p+f,d+m,C+v).normalize();else if(t===Or)s[5].setComponents(c,f,m,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),fi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),fi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(fi)}intersectsSprite(e){fi.center.set(0,0,0);const t=Ff.distanceTo(e.center);return fi.radius=.7071067811865476+t,fi.applyMatrix4(e.matrixWorld),this.intersectsSphere(fi)}intersectsSphere(e){const t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const s=t[n];if(pr.x=s.normal.x>0?e.max.x:e.min.x,pr.y=s.normal.y>0?e.max.y:e.min.y,pr.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(pr)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class Pa extends ri{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Ne(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}}const kr=new D,Hr=new D,Yl=new lt,Es=new Ja,mr=new Pi,Eo=new D,$l=new D;class Of extends Lt{constructor(e=new At,t=new Pa){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)kr.fromBufferAttribute(t,s-1),Hr.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=kr.distanceTo(Hr);e.setAttribute("lineDistance",new dt(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){const n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),mr.copy(n.boundingSphere),mr.applyMatrix4(s),mr.radius+=r,e.ray.intersectsSphere(mr)===!1)return;Yl.copy(s).invert(),Es.copy(e.ray).applyMatrix4(Yl);const a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=this.isLineSegments?2:1,h=n.index,f=n.attributes.position;if(h!==null){const p=Math.max(0,o.start),g=Math.min(h.count,o.start+o.count);for(let x=p,m=g-1;x<m;x+=l){const d=h.getX(x),_=h.getX(x+1),E=gr(this,e,Es,c,d,_,x);E&&t.push(E)}if(this.isLineLoop){const x=h.getX(g-1),m=h.getX(p),d=gr(this,e,Es,c,x,m,g-1);d&&t.push(d)}}else{const p=Math.max(0,o.start),g=Math.min(f.count,o.start+o.count);for(let x=p,m=g-1;x<m;x+=l){const d=gr(this,e,Es,c,x,x+1,x);d&&t.push(d)}if(this.isLineLoop){const x=gr(this,e,Es,c,g-1,p,g-1);x&&t.push(x)}}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}}function gr(i,e,t,n,s,r,o){const a=i.geometry.attributes.position;if(kr.fromBufferAttribute(a,s),Hr.fromBufferAttribute(a,r),t.distanceSqToSegment(kr,Hr,Eo,$l)>n)return;Eo.applyMatrix4(i.matrixWorld);const l=e.ray.origin.distanceTo(Eo);if(!(l<e.near||l>e.far))return{distance:l,point:$l.clone().applyMatrix4(i.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:i}}const Jl=new D,Zl=new D;class Kl extends Of{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)Jl.fromBufferAttribute(t,s),Zl.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+Jl.distanceTo(Zl);e.setAttribute("lineDistance",new dt(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class gh extends ri{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ne(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}const jl=new lt,La=new Ja,_r=new Pi,xr=new D;class Bf extends Lt{constructor(e=new At,t=new gh){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){const n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),_r.copy(n.boundingSphere),_r.applyMatrix4(s),_r.radius+=r,e.ray.intersectsSphere(_r)===!1)return;jl.copy(s).invert(),La.copy(e.ray).applyMatrix4(jl);const a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=n.index,u=n.attributes.position;if(l!==null){const f=Math.max(0,o.start),p=Math.min(l.count,o.start+o.count);for(let g=f,x=p;g<x;g++){const m=l.getX(g);xr.fromBufferAttribute(u,m),Ql(xr,m,c,s,e,t,this)}}else{const f=Math.max(0,o.start),p=Math.min(u.count,o.start+o.count);for(let g=f,x=p;g<x;g++)xr.fromBufferAttribute(u,g),Ql(xr,g,c,s,e,t,this)}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}}function Ql(i,e,t,n,s,r,o){const a=La.distanceSqToPoint(i);if(a<t){const c=new D;La.closestPointToPoint(i,c),c.applyMatrix4(n);const l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(a),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}class _h extends kt{constructor(e,t,n,s,r,o,a,c,l){super(e,t,n,s,r,o,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}}class xh extends kt{constructor(e,t,n=Ti,s,r,o,a=on,c=on,l,h=Os,u=1){if(h!==Os&&h!==Bs)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const f={width:e,height:t,depth:u};super(f,s,r,o,a,c,h,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new $a(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}class vh extends kt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class nn extends At{constructor(e=1,t=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:s},t=Math.max(3,t);const r=[],o=[],a=[],c=[],l=new D,h=new fe;o.push(0,0,0),a.push(0,0,1),c.push(.5,.5);for(let u=0,f=3;u<=t;u++,f+=3){const p=n+u/t*s;l.x=e*Math.cos(p),l.y=e*Math.sin(p),o.push(l.x,l.y,l.z),a.push(0,0,1),h.x=(o[f]/e+1)/2,h.y=(o[f+1]/e+1)/2,c.push(h.x,h.y)}for(let u=1;u<=t;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new dt(o,3)),this.setAttribute("normal",new dt(a,3)),this.setAttribute("uv",new dt(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new nn(e.radius,e.segments,e.thetaStart,e.thetaLength)}}class Bt extends At{constructor(e=1,t=1,n=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};const l=this;s=Math.floor(s),r=Math.floor(r);const h=[],u=[],f=[],p=[];let g=0;const x=[],m=n/2;let d=0;_(),o===!1&&(e>0&&E(!0),t>0&&E(!1)),this.setIndex(h),this.setAttribute("position",new dt(u,3)),this.setAttribute("normal",new dt(f,3)),this.setAttribute("uv",new dt(p,2));function _(){const v=new D,C=new D;let P=0;const A=(t-e)/n;for(let L=0;L<=r;L++){const y=[],M=L/r,b=M*(t-e)+e;for(let R=0;R<=s;R++){const I=R/s,N=I*c+a,F=Math.sin(N),B=Math.cos(N);C.x=b*F,C.y=-M*n+m,C.z=b*B,u.push(C.x,C.y,C.z),v.set(F,A,B).normalize(),f.push(v.x,v.y,v.z),p.push(I,1-M),y.push(g++)}x.push(y)}for(let L=0;L<s;L++)for(let y=0;y<r;y++){const M=x[y][L],b=x[y+1][L],R=x[y+1][L+1],I=x[y][L+1];(e>0||y!==0)&&(h.push(M,b,I),P+=3),(t>0||y!==r-1)&&(h.push(b,R,I),P+=3)}l.addGroup(d,P,0),d+=P}function E(v){const C=g,P=new fe,A=new D;let L=0;const y=v===!0?e:t,M=v===!0?1:-1;for(let R=1;R<=s;R++)u.push(0,m*M,0),f.push(0,M,0),p.push(.5,.5),g++;const b=g;for(let R=0;R<=s;R++){const N=R/s*c+a,F=Math.cos(N),B=Math.sin(N);A.x=y*B,A.y=m*M,A.z=y*F,u.push(A.x,A.y,A.z),f.push(0,M,0),P.x=F*.5+.5,P.y=B*.5*M+.5,p.push(P.x,P.y),g++}for(let R=0;R<s;R++){const I=C+R,N=b+R;v===!0?h.push(N,N+1,I):h.push(N+1,N,I),L+=3}l.addGroup(d,L,v===!0?1:2),d+=L}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Bt(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class Gr extends Bt{constructor(e=1,t=1,n=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,e,t,n,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(e){return new Gr(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class Xr extends At{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};const r=[],o=[];a(s),l(n),h(),this.setAttribute("position",new dt(r,3)),this.setAttribute("normal",new dt(r.slice(),3)),this.setAttribute("uv",new dt(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(_){const E=new D,v=new D,C=new D;for(let P=0;P<t.length;P+=3)p(t[P+0],E),p(t[P+1],v),p(t[P+2],C),c(E,v,C,_)}function c(_,E,v,C){const P=C+1,A=[];for(let L=0;L<=P;L++){A[L]=[];const y=_.clone().lerp(v,L/P),M=E.clone().lerp(v,L/P),b=P-L;for(let R=0;R<=b;R++)R===0&&L===P?A[L][R]=y:A[L][R]=y.clone().lerp(M,R/b)}for(let L=0;L<P;L++)for(let y=0;y<2*(P-L)-1;y++){const M=Math.floor(y/2);y%2===0?(f(A[L][M+1]),f(A[L+1][M]),f(A[L][M])):(f(A[L][M+1]),f(A[L+1][M+1]),f(A[L+1][M]))}}function l(_){const E=new D;for(let v=0;v<r.length;v+=3)E.x=r[v+0],E.y=r[v+1],E.z=r[v+2],E.normalize().multiplyScalar(_),r[v+0]=E.x,r[v+1]=E.y,r[v+2]=E.z}function h(){const _=new D;for(let E=0;E<r.length;E+=3){_.x=r[E+0],_.y=r[E+1],_.z=r[E+2];const v=m(_)/2/Math.PI+.5,C=d(_)/Math.PI+.5;o.push(v,1-C)}g(),u()}function u(){for(let _=0;_<o.length;_+=6){const E=o[_+0],v=o[_+2],C=o[_+4],P=Math.max(E,v,C),A=Math.min(E,v,C);P>.9&&A<.1&&(E<.2&&(o[_+0]+=1),v<.2&&(o[_+2]+=1),C<.2&&(o[_+4]+=1))}}function f(_){r.push(_.x,_.y,_.z)}function p(_,E){const v=_*3;E.x=e[v+0],E.y=e[v+1],E.z=e[v+2]}function g(){const _=new D,E=new D,v=new D,C=new D,P=new fe,A=new fe,L=new fe;for(let y=0,M=0;y<r.length;y+=9,M+=6){_.set(r[y+0],r[y+1],r[y+2]),E.set(r[y+3],r[y+4],r[y+5]),v.set(r[y+6],r[y+7],r[y+8]),P.set(o[M+0],o[M+1]),A.set(o[M+2],o[M+3]),L.set(o[M+4],o[M+5]),C.copy(_).add(E).add(v).divideScalar(3);const b=m(C);x(P,M+0,_,b),x(A,M+2,E,b),x(L,M+4,v,b)}}function x(_,E,v,C){C<0&&_.x===1&&(o[E]=_.x-1),v.x===0&&v.z===0&&(o[E]=C/2/Math.PI+.5)}function m(_){return Math.atan2(_.z,-_.x)}function d(_){return Math.atan2(-_.y,Math.sqrt(_.x*_.x+_.z*_.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Xr(e.vertices,e.indices,e.radius,e.details)}}const vr=new D,yr=new D,bo=new D,Mr=new sn;class zf extends At{constructor(e=null,t=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:e,thresholdAngle:t},e!==null){const s=Math.pow(10,4),r=Math.cos(Ir*t),o=e.getIndex(),a=e.getAttribute("position"),c=o?o.count:a.count,l=[0,0,0],h=["a","b","c"],u=new Array(3),f={},p=[];for(let g=0;g<c;g+=3){o?(l[0]=o.getX(g),l[1]=o.getX(g+1),l[2]=o.getX(g+2)):(l[0]=g,l[1]=g+1,l[2]=g+2);const{a:x,b:m,c:d}=Mr;if(x.fromBufferAttribute(a,l[0]),m.fromBufferAttribute(a,l[1]),d.fromBufferAttribute(a,l[2]),Mr.getNormal(bo),u[0]=`${Math.round(x.x*s)},${Math.round(x.y*s)},${Math.round(x.z*s)}`,u[1]=`${Math.round(m.x*s)},${Math.round(m.y*s)},${Math.round(m.z*s)}`,u[2]=`${Math.round(d.x*s)},${Math.round(d.y*s)},${Math.round(d.z*s)}`,!(u[0]===u[1]||u[1]===u[2]||u[2]===u[0]))for(let _=0;_<3;_++){const E=(_+1)%3,v=u[_],C=u[E],P=Mr[h[_]],A=Mr[h[E]],L=`${v}_${C}`,y=`${C}_${v}`;y in f&&f[y]?(bo.dot(f[y].normal)<=r&&(p.push(P.x,P.y,P.z),p.push(A.x,A.y,A.z)),f[y]=null):L in f||(f[L]={index0:l[_],index1:l[E],normal:bo.clone()})}}for(const g in f)if(f[g]){const{index0:x,index1:m}=f[g];vr.fromBufferAttribute(a,x),yr.fromBufferAttribute(a,m),p.push(vr.x,vr.y,vr.z),p.push(yr.x,yr.y,yr.z)}this.setAttribute("position",new dt(p,3))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}}class Pn{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(e,t){const n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){const t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){const t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){const e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const t=[];let n,s=this.getPoint(0),r=0;t.push(0);for(let o=1;o<=e;o++)n=this.getPoint(o/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){const n=this.getLengths();let s=0;const r=n.length;let o;t?o=t:o=e*n[r-1];let a=0,c=r-1,l;for(;a<=c;)if(s=Math.floor(a+(c-a)/2),l=n[s]-o,l<0)a=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,n[s]===o)return s/(r-1);const h=n[s],f=n[s+1]-h,p=(o-h)/f;return(s+p)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);const o=this.getPoint(s),a=this.getPoint(r),c=t||(o.isVector2?new fe:new D);return c.copy(a).sub(o).normalize(),c}getTangentAt(e,t){const n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){const n=new D,s=[],r=[],o=[],a=new D,c=new lt;for(let p=0;p<=e;p++){const g=p/e;s[p]=this.getTangentAt(g,new D)}r[0]=new D,o[0]=new D;let l=Number.MAX_VALUE;const h=Math.abs(s[0].x),u=Math.abs(s[0].y),f=Math.abs(s[0].z);h<=l&&(l=h,n.set(1,0,0)),u<=l&&(l=u,n.set(0,1,0)),f<=l&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let p=1;p<=e;p++){if(r[p]=r[p-1].clone(),o[p]=o[p-1].clone(),a.crossVectors(s[p-1],s[p]),a.length()>Number.EPSILON){a.normalize();const g=Math.acos(it(s[p-1].dot(s[p]),-1,1));r[p].applyMatrix4(c.makeRotationAxis(a,g))}o[p].crossVectors(s[p],r[p])}if(t===!0){let p=Math.acos(it(r[0].dot(r[e]),-1,1));p/=e,s[0].dot(a.crossVectors(r[0],r[e]))>0&&(p=-p);for(let g=1;g<=e;g++)r[g].applyMatrix4(c.makeRotationAxis(s[g],p*g)),o[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){const e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}}class ja extends Pn{constructor(e=0,t=0,n=1,s=1,r=0,o=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=c}getPoint(e,t=new fe){const n=t,s=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);const a=this.aStartAngle+e*r;let c=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){const h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=c-this.aX,p=l-this.aY;c=f*h-p*u+this.aX,l=f*u+p*h+this.aY}return n.set(c,l)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){const e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}}class kf extends ja{constructor(e,t,n,s,r,o){super(e,t,n,n,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}}function Qa(){let i=0,e=0,t=0,n=0;function s(r,o,a,c){i=r,e=a,t=-3*r+3*o-2*a-c,n=2*r-2*o+a+c}return{initCatmullRom:function(r,o,a,c,l){s(o,a,l*(a-r),l*(c-o))},initNonuniformCatmullRom:function(r,o,a,c,l,h,u){let f=(o-r)/l-(a-r)/(l+h)+(a-o)/h,p=(a-o)/h-(c-o)/(h+u)+(c-a)/u;f*=h,p*=h,s(o,a,f,p)},calc:function(r){const o=r*r,a=o*r;return i+e*r+t*o+n*a}}}const Sr=new D,wo=new Qa,To=new Qa,Ao=new Qa;class Hf extends Pn{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new D){const n=t,s=this.points,r=s.length,o=(r-(this.closed?0:1))*e;let a=Math.floor(o),c=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:c===0&&a===r-1&&(a=r-2,c=1);let l,h;this.closed||a>0?l=s[(a-1)%r]:(Sr.subVectors(s[0],s[1]).add(s[0]),l=Sr);const u=s[a%r],f=s[(a+1)%r];if(this.closed||a+2<r?h=s[(a+2)%r]:(Sr.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Sr),this.curveType==="centripetal"||this.curveType==="chordal"){const p=this.curveType==="chordal"?.5:.25;let g=Math.pow(l.distanceToSquared(u),p),x=Math.pow(u.distanceToSquared(f),p),m=Math.pow(f.distanceToSquared(h),p);x<1e-4&&(x=1),g<1e-4&&(g=x),m<1e-4&&(m=x),wo.initNonuniformCatmullRom(l.x,u.x,f.x,h.x,g,x,m),To.initNonuniformCatmullRom(l.y,u.y,f.y,h.y,g,x,m),Ao.initNonuniformCatmullRom(l.z,u.z,f.z,h.z,g,x,m)}else this.curveType==="catmullrom"&&(wo.initCatmullRom(l.x,u.x,f.x,h.x,this.tension),To.initCatmullRom(l.y,u.y,f.y,h.y,this.tension),Ao.initCatmullRom(l.z,u.z,f.z,h.z,this.tension));return n.set(wo.calc(c),To.calc(c),Ao.calc(c)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){const s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const s=e.points[t];this.points.push(new D().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}}function ec(i,e,t,n,s){const r=(n-e)*.5,o=(s-t)*.5,a=i*i,c=i*a;return(2*t-2*n+r+o)*c+(-3*t+3*n-2*r-o)*a+r*i+t}function Gf(i,e){const t=1-i;return t*t*e}function Vf(i,e){return 2*(1-i)*i*e}function Wf(i,e){return i*i*e}function Rs(i,e,t,n){return Gf(i,e)+Vf(i,t)+Wf(i,n)}function Xf(i,e){const t=1-i;return t*t*t*e}function qf(i,e){const t=1-i;return 3*t*t*i*e}function Yf(i,e){return 3*(1-i)*i*i*e}function $f(i,e){return i*i*i*e}function Ps(i,e,t,n,s){return Xf(i,e)+qf(i,t)+Yf(i,n)+$f(i,s)}class yh extends Pn{constructor(e=new fe,t=new fe,n=new fe,s=new fe){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new fe){const n=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Ps(e,s.x,r.x,o.x,a.x),Ps(e,s.y,r.y,o.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class Jf extends Pn{constructor(e=new D,t=new D,n=new D,s=new D){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new D){const n=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Ps(e,s.x,r.x,o.x,a.x),Ps(e,s.y,r.y,o.y,a.y),Ps(e,s.z,r.z,o.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class Mh extends Pn{constructor(e=new fe,t=new fe){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new fe){const n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new fe){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Zf extends Pn{constructor(e=new D,t=new D){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new D){const n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new D){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Sh extends Pn{constructor(e=new fe,t=new fe,n=new fe){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new fe){const n=t,s=this.v0,r=this.v1,o=this.v2;return n.set(Rs(e,s.x,r.x,o.x),Rs(e,s.y,r.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Kf extends Pn{constructor(e=new D,t=new D,n=new D){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new D){const n=t,s=this.v0,r=this.v1,o=this.v2;return n.set(Rs(e,s.x,r.x,o.x),Rs(e,s.y,r.y,o.y),Rs(e,s.z,r.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Eh extends Pn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new fe){const n=t,s=this.points,r=(s.length-1)*e,o=Math.floor(r),a=r-o,c=s[o===0?o:o-1],l=s[o],h=s[o>s.length-2?s.length-1:o+1],u=s[o>s.length-3?s.length-1:o+2];return n.set(ec(a,c.x,l.x,h.x,u.x),ec(a,c.y,l.y,h.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const s=e.points[t];this.points.push(s.clone())}return this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){const s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const s=e.points[t];this.points.push(new fe().fromArray(s))}return this}}var Ia=Object.freeze({__proto__:null,ArcCurve:kf,CatmullRomCurve3:Hf,CubicBezierCurve:yh,CubicBezierCurve3:Jf,EllipseCurve:ja,LineCurve:Mh,LineCurve3:Zf,QuadraticBezierCurve:Sh,QuadraticBezierCurve3:Kf,SplineCurve:Eh});class jf extends Pn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){const e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){const n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Ia[n](t,e))}return this}getPoint(e,t){const n=e*this.getLength(),s=this.getCurveLengths();let r=0;for(;r<s.length;){if(s[r]>=n){const o=s[r]-n,a=this.curves[r],c=a.getLength(),l=c===0?0:1-o/c;return a.getPointAt(l,t)}r++}return null}getLength(){const e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const e=[];let t=0;for(let n=0,s=this.curves.length;n<s;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){const t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){const t=[];let n;for(let s=0,r=this.curves;s<r.length;s++){const o=r[s],a=o.isEllipseCurve?e*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?e*o.points.length:e,c=o.getPoints(a);for(let l=0;l<c.length;l++){const h=c[l];n&&n.equals(h)||(t.push(h),n=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){const s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this}toJSON(){const e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){const s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){const s=e.curves[t];this.curves.push(new Ia[s.type]().fromJSON(s))}return this}}class tc extends jf{constructor(e){super(),this.type="Path",this.currentPoint=new fe,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){const n=new Mh(this.currentPoint.clone(),new fe(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,s){const r=new Sh(this.currentPoint.clone(),new fe(e,t),new fe(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(e,t,n,s,r,o){const a=new yh(this.currentPoint.clone(),new fe(e,t),new fe(n,s),new fe(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(e){const t=[this.currentPoint.clone()].concat(e),n=new Eh(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,s,r,o){const a=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(e+a,t+c,n,s,r,o),this}absarc(e,t,n,s,r,o){return this.absellipse(e,t,n,n,s,r,o),this}ellipse(e,t,n,s,r,o,a,c){const l=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+l,t+h,n,s,r,o,a,c),this}absellipse(e,t,n,s,r,o,a,c){const l=new ja(e,t,n,s,r,o,a,c);if(this.curves.length>0){const u=l.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(l);const h=l.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){const e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}}class jn extends tc{constructor(e){super(e),this.uuid=Hn(),this.type="Shape",this.holes=[]}getPointsHoles(e){const t=[];for(let n=0,s=this.holes.length;n<s;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){const s=e.holes[t];this.holes.push(s.clone())}return this}toJSON(){const e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){const s=this.holes[t];e.holes.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){const s=e.holes[t];this.holes.push(new tc().fromJSON(s))}return this}}function Qf(i,e,t=2){const n=e&&e.length,s=n?e[0]*t:i.length;let r=bh(i,0,s,t,!0);const o=[];if(!r||r.next===r.prev)return o;let a,c,l;if(n&&(r=sd(i,e,r,t)),i.length>80*t){a=1/0,c=1/0;let h=-1/0,u=-1/0;for(let f=t;f<s;f+=t){const p=i[f],g=i[f+1];p<a&&(a=p),g<c&&(c=g),p>h&&(h=p),g>u&&(u=g)}l=Math.max(h-a,u-c),l=l!==0?32767/l:0}return ks(r,o,t,a,c,l,0),o}function bh(i,e,t,n,s){let r;if(s===md(i,e,t,n)>0)for(let o=e;o<t;o+=n)r=nc(o/n|0,i[o],i[o+1],r);else for(let o=t-n;o>=e;o-=n)r=nc(o/n|0,i[o],i[o+1],r);return r&&ls(r,r.next)&&(Gs(r),r=r.next),r}function Ci(i,e){if(!i)return i;e||(e=i);let t=i,n;do if(n=!1,!t.steiner&&(ls(t,t.next)||wt(t.prev,t,t.next)===0)){if(Gs(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function ks(i,e,t,n,s,r,o){if(!i)return;!o&&r&&cd(i,n,s,r);let a=i;for(;i.prev!==i.next;){const c=i.prev,l=i.next;if(r?td(i,n,s,r):ed(i)){e.push(c.i,i.i,l.i),Gs(i),i=l.next,a=l.next;continue}if(i=l,i===a){o?o===1?(i=nd(Ci(i),e),ks(i,e,t,n,s,r,2)):o===2&&id(i,e,t,n,s,r):ks(Ci(i),e,t,n,s,r,1);break}}}function ed(i){const e=i.prev,t=i,n=i.next;if(wt(e,t,n)>=0)return!1;const s=e.x,r=t.x,o=n.x,a=e.y,c=t.y,l=n.y,h=Math.min(s,r,o),u=Math.min(a,c,l),f=Math.max(s,r,o),p=Math.max(a,c,l);let g=n.next;for(;g!==e;){if(g.x>=h&&g.x<=f&&g.y>=u&&g.y<=p&&As(s,a,r,c,o,l,g.x,g.y)&&wt(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function td(i,e,t,n){const s=i.prev,r=i,o=i.next;if(wt(s,r,o)>=0)return!1;const a=s.x,c=r.x,l=o.x,h=s.y,u=r.y,f=o.y,p=Math.min(a,c,l),g=Math.min(h,u,f),x=Math.max(a,c,l),m=Math.max(h,u,f),d=Da(p,g,e,t,n),_=Da(x,m,e,t,n);let E=i.prevZ,v=i.nextZ;for(;E&&E.z>=d&&v&&v.z<=_;){if(E.x>=p&&E.x<=x&&E.y>=g&&E.y<=m&&E!==s&&E!==o&&As(a,h,c,u,l,f,E.x,E.y)&&wt(E.prev,E,E.next)>=0||(E=E.prevZ,v.x>=p&&v.x<=x&&v.y>=g&&v.y<=m&&v!==s&&v!==o&&As(a,h,c,u,l,f,v.x,v.y)&&wt(v.prev,v,v.next)>=0))return!1;v=v.nextZ}for(;E&&E.z>=d;){if(E.x>=p&&E.x<=x&&E.y>=g&&E.y<=m&&E!==s&&E!==o&&As(a,h,c,u,l,f,E.x,E.y)&&wt(E.prev,E,E.next)>=0)return!1;E=E.prevZ}for(;v&&v.z<=_;){if(v.x>=p&&v.x<=x&&v.y>=g&&v.y<=m&&v!==s&&v!==o&&As(a,h,c,u,l,f,v.x,v.y)&&wt(v.prev,v,v.next)>=0)return!1;v=v.nextZ}return!0}function nd(i,e){let t=i;do{const n=t.prev,s=t.next.next;!ls(n,s)&&Th(n,t,t.next,s)&&Hs(n,s)&&Hs(s,n)&&(e.push(n.i,t.i,s.i),Gs(t),Gs(t.next),t=i=s),t=t.next}while(t!==i);return Ci(t)}function id(i,e,t,n,s,r){let o=i;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&fd(o,a)){let c=Ah(o,a);o=Ci(o,o.next),c=Ci(c,c.next),ks(o,e,t,n,s,r,0),ks(c,e,t,n,s,r,0);return}a=a.next}o=o.next}while(o!==i)}function sd(i,e,t,n){const s=[];for(let r=0,o=e.length;r<o;r++){const a=e[r]*n,c=r<o-1?e[r+1]*n:i.length,l=bh(i,a,c,n,!1);l===l.next&&(l.steiner=!0),s.push(ud(l))}s.sort(rd);for(let r=0;r<s.length;r++)t=od(s[r],t);return t}function rd(i,e){let t=i.x-e.x;if(t===0&&(t=i.y-e.y,t===0)){const n=(i.next.y-i.y)/(i.next.x-i.x),s=(e.next.y-e.y)/(e.next.x-e.x);t=n-s}return t}function od(i,e){const t=ad(i,e);if(!t)return e;const n=Ah(t,i);return Ci(n,n.next),Ci(t,t.next)}function ad(i,e){let t=e;const n=i.x,s=i.y;let r=-1/0,o;if(ls(i,t))return t;do{if(ls(i,t.next))return t.next;if(s<=t.y&&s>=t.next.y&&t.next.y!==t.y){const u=t.x+(s-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(u<=n&&u>r&&(r=u,o=t.x<t.next.x?t:t.next,u===n))return o}t=t.next}while(t!==e);if(!o)return null;const a=o,c=o.x,l=o.y;let h=1/0;t=o;do{if(n>=t.x&&t.x>=c&&n!==t.x&&wh(s<l?n:r,s,c,l,s<l?r:n,s,t.x,t.y)){const u=Math.abs(s-t.y)/(n-t.x);Hs(t,i)&&(u<h||u===h&&(t.x>o.x||t.x===o.x&&ld(o,t)))&&(o=t,h=u)}t=t.next}while(t!==a);return o}function ld(i,e){return wt(i.prev,i,e.prev)<0&&wt(e.next,i,i.next)<0}function cd(i,e,t,n){let s=i;do s.z===0&&(s.z=Da(s.x,s.y,e,t,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,hd(s)}function hd(i){let e,t=1;do{let n=i,s;i=null;let r=null;for(e=0;n;){e++;let o=n,a=0;for(let l=0;l<t&&(a++,o=o.nextZ,!!o);l++);let c=t;for(;a>0||c>0&&o;)a!==0&&(c===0||!o||n.z<=o.z)?(s=n,n=n.nextZ,a--):(s=o,o=o.nextZ,c--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;n=o}r.nextZ=null,t*=2}while(e>1);return i}function Da(i,e,t,n,s){return i=(i-t)*s|0,e=(e-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,i|e<<1}function ud(i){let e=i,t=i;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==i);return t}function wh(i,e,t,n,s,r,o,a){return(s-o)*(e-a)>=(i-o)*(r-a)&&(i-o)*(n-a)>=(t-o)*(e-a)&&(t-o)*(r-a)>=(s-o)*(n-a)}function As(i,e,t,n,s,r,o,a){return!(i===o&&e===a)&&wh(i,e,t,n,s,r,o,a)}function fd(i,e){return i.next.i!==e.i&&i.prev.i!==e.i&&!dd(i,e)&&(Hs(i,e)&&Hs(e,i)&&pd(i,e)&&(wt(i.prev,i,e.prev)||wt(i,e.prev,e))||ls(i,e)&&wt(i.prev,i,i.next)>0&&wt(e.prev,e,e.next)>0)}function wt(i,e,t){return(e.y-i.y)*(t.x-e.x)-(e.x-i.x)*(t.y-e.y)}function ls(i,e){return i.x===e.x&&i.y===e.y}function Th(i,e,t,n){const s=br(wt(i,e,t)),r=br(wt(i,e,n)),o=br(wt(t,n,i)),a=br(wt(t,n,e));return!!(s!==r&&o!==a||s===0&&Er(i,t,e)||r===0&&Er(i,n,e)||o===0&&Er(t,i,n)||a===0&&Er(t,e,n))}function Er(i,e,t){return e.x<=Math.max(i.x,t.x)&&e.x>=Math.min(i.x,t.x)&&e.y<=Math.max(i.y,t.y)&&e.y>=Math.min(i.y,t.y)}function br(i){return i>0?1:i<0?-1:0}function dd(i,e){let t=i;do{if(t.i!==i.i&&t.next.i!==i.i&&t.i!==e.i&&t.next.i!==e.i&&Th(t,t.next,i,e))return!0;t=t.next}while(t!==i);return!1}function Hs(i,e){return wt(i.prev,i,i.next)<0?wt(i,e,i.next)>=0&&wt(i,i.prev,e)>=0:wt(i,e,i.prev)<0||wt(i,i.next,e)<0}function pd(i,e){let t=i,n=!1;const s=(i.x+e.x)/2,r=(i.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&s<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==i);return n}function Ah(i,e){const t=Ua(i.i,i.x,i.y),n=Ua(e.i,e.x,e.y),s=i.next,r=e.prev;return i.next=e,e.prev=i,t.next=s,s.prev=t,n.next=t,t.prev=n,r.next=n,n.prev=r,n}function nc(i,e,t,n){const s=Ua(i,e,t);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function Gs(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function Ua(i,e,t){return{i,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function md(i,e,t,n){let s=0;for(let r=e,o=t-n;r<t;r+=n)s+=(i[o]-i[r])*(i[r+1]+i[o+1]),o=r;return s}class gd{static triangulate(e,t,n=2){return Qf(e,t,n)}}class zn{static area(e){const t=e.length;let n=0;for(let s=t-1,r=0;r<t;s=r++)n+=e[s].x*e[r].y-e[r].x*e[s].y;return n*.5}static isClockWise(e){return zn.area(e)<0}static triangulateShape(e,t){const n=[],s=[],r=[];ic(e),sc(n,e);let o=e.length;t.forEach(ic);for(let c=0;c<t.length;c++)s.push(o),o+=t[c].length,sc(n,t[c]);const a=gd.triangulate(n,s);for(let c=0;c<a.length;c+=3)r.push(a.slice(c,c+3));return r}}function ic(i){const e=i.length;e>2&&i[e-1].equals(i[0])&&i.pop()}function sc(i,e){for(let t=0;t<e.length;t++)i.push(e[t].x),i.push(e[t].y)}class xi extends At{constructor(e=new jn([new fe(.5,.5),new fe(-.5,.5),new fe(-.5,-.5),new fe(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];const n=this,s=[],r=[];for(let a=0,c=e.length;a<c;a++){const l=e[a];o(l)}this.setAttribute("position",new dt(s,3)),this.setAttribute("uv",new dt(r,2)),this.computeVertexNormals();function o(a){const c=[],l=t.curveSegments!==void 0?t.curveSegments:12,h=t.steps!==void 0?t.steps:1,u=t.depth!==void 0?t.depth:1;let f=t.bevelEnabled!==void 0?t.bevelEnabled:!0,p=t.bevelThickness!==void 0?t.bevelThickness:.2,g=t.bevelSize!==void 0?t.bevelSize:p-.1,x=t.bevelOffset!==void 0?t.bevelOffset:0,m=t.bevelSegments!==void 0?t.bevelSegments:3;const d=t.extrudePath,_=t.UVGenerator!==void 0?t.UVGenerator:_d;let E,v=!1,C,P,A,L;d&&(E=d.getSpacedPoints(h),v=!0,f=!1,C=d.computeFrenetFrames(h,!1),P=new D,A=new D,L=new D),f||(m=0,p=0,g=0,x=0);const y=a.extractPoints(l);let M=y.shape;const b=y.holes;if(!zn.isClockWise(M)){M=M.reverse();for(let re=0,se=b.length;re<se;re++){const ee=b[re];zn.isClockWise(ee)&&(b[re]=ee.reverse())}}function I(re){const ee=10000000000000001e-36;let j=re[0];for(let Z=1;Z<=re.length;Z++){const X=Z%re.length,W=re[X],ge=W.x-j.x,ve=W.y-j.y,T=ge*ge+ve*ve,S=Math.max(Math.abs(W.x),Math.abs(W.y),Math.abs(j.x),Math.abs(j.y)),z=ee*S*S;if(T<=z){re.splice(X,1),Z--;continue}j=W}}I(M),b.forEach(I);const N=b.length,F=M;for(let re=0;re<N;re++){const se=b[re];M=M.concat(se)}function B(re,se,ee){return se||console.error("THREE.ExtrudeGeometry: vec does not exist"),re.clone().addScaledVector(se,ee)}const q=M.length;function k(re,se,ee){let j,Z,X;const W=re.x-se.x,ge=re.y-se.y,ve=ee.x-re.x,T=ee.y-re.y,S=W*W+ge*ge,z=W*T-ge*ve;if(Math.abs(z)>Number.EPSILON){const V=Math.sqrt(S),te=Math.sqrt(ve*ve+T*T),Y=se.x-ge/V,we=se.y+W/V,de=ee.x-T/te,Te=ee.y+ve/te,Ae=((de-Y)*T-(Te-we)*ve)/(W*T-ge*ve);j=Y+W*Ae-re.x,Z=we+ge*Ae-re.y;const he=j*j+Z*Z;if(he<=2)return new fe(j,Z);X=Math.sqrt(he/2)}else{let V=!1;W>Number.EPSILON?ve>Number.EPSILON&&(V=!0):W<-Number.EPSILON?ve<-Number.EPSILON&&(V=!0):Math.sign(ge)===Math.sign(T)&&(V=!0),V?(j=-ge,Z=W,X=Math.sqrt(S)):(j=W,Z=ge,X=Math.sqrt(S/2))}return new fe(j/X,Z/X)}const Q=[];for(let re=0,se=F.length,ee=se-1,j=re+1;re<se;re++,ee++,j++)ee===se&&(ee=0),j===se&&(j=0),Q[re]=k(F[re],F[ee],F[j]);const oe=[];let me,Fe=Q.concat();for(let re=0,se=N;re<se;re++){const ee=b[re];me=[];for(let j=0,Z=ee.length,X=Z-1,W=j+1;j<Z;j++,X++,W++)X===Z&&(X=0),W===Z&&(W=0),me[j]=k(ee[j],ee[X],ee[W]);oe.push(me),Fe=Fe.concat(me)}let Ye;if(m===0)Ye=zn.triangulateShape(F,b);else{const re=[],se=[];for(let ee=0;ee<m;ee++){const j=ee/m,Z=p*Math.cos(j*Math.PI/2),X=g*Math.sin(j*Math.PI/2)+x;for(let W=0,ge=F.length;W<ge;W++){const ve=B(F[W],Q[W],X);Ue(ve.x,ve.y,-Z),j===0&&re.push(ve)}for(let W=0,ge=N;W<ge;W++){const ve=b[W];me=oe[W];const T=[];for(let S=0,z=ve.length;S<z;S++){const V=B(ve[S],me[S],X);Ue(V.x,V.y,-Z),j===0&&T.push(V)}j===0&&se.push(T)}}Ye=zn.triangulateShape(re,se)}const je=Ye.length,$e=g+x;for(let re=0;re<q;re++){const se=f?B(M[re],Fe[re],$e):M[re];v?(A.copy(C.normals[0]).multiplyScalar(se.x),P.copy(C.binormals[0]).multiplyScalar(se.y),L.copy(E[0]).add(A).add(P),Ue(L.x,L.y,L.z)):Ue(se.x,se.y,0)}for(let re=1;re<=h;re++)for(let se=0;se<q;se++){const ee=f?B(M[se],Fe[se],$e):M[se];v?(A.copy(C.normals[re]).multiplyScalar(ee.x),P.copy(C.binormals[re]).multiplyScalar(ee.y),L.copy(E[re]).add(A).add(P),Ue(L.x,L.y,L.z)):Ue(ee.x,ee.y,u/h*re)}for(let re=m-1;re>=0;re--){const se=re/m,ee=p*Math.cos(se*Math.PI/2),j=g*Math.sin(se*Math.PI/2)+x;for(let Z=0,X=F.length;Z<X;Z++){const W=B(F[Z],Q[Z],j);Ue(W.x,W.y,u+ee)}for(let Z=0,X=b.length;Z<X;Z++){const W=b[Z];me=oe[Z];for(let ge=0,ve=W.length;ge<ve;ge++){const T=B(W[ge],me[ge],j);v?Ue(T.x,T.y+E[h-1].y,E[h-1].x+ee):Ue(T.x,T.y,u+ee)}}}K(),ae();function K(){const re=s.length/3;if(f){let se=0,ee=q*se;for(let j=0;j<je;j++){const Z=Ye[j];be(Z[2]+ee,Z[1]+ee,Z[0]+ee)}se=h+m*2,ee=q*se;for(let j=0;j<je;j++){const Z=Ye[j];be(Z[0]+ee,Z[1]+ee,Z[2]+ee)}}else{for(let se=0;se<je;se++){const ee=Ye[se];be(ee[2],ee[1],ee[0])}for(let se=0;se<je;se++){const ee=Ye[se];be(ee[0]+q*h,ee[1]+q*h,ee[2]+q*h)}}n.addGroup(re,s.length/3-re,0)}function ae(){const re=s.length/3;let se=0;Ee(F,se),se+=F.length;for(let ee=0,j=b.length;ee<j;ee++){const Z=b[ee];Ee(Z,se),se+=Z.length}n.addGroup(re,s.length/3-re,1)}function Ee(re,se){let ee=re.length;for(;--ee>=0;){const j=ee;let Z=ee-1;Z<0&&(Z=re.length-1);for(let X=0,W=h+m*2;X<W;X++){const ge=q*X,ve=q*(X+1),T=se+j+ge,S=se+Z+ge,z=se+Z+ve,V=se+j+ve;et(T,S,z,V)}}}function Ue(re,se,ee){c.push(re),c.push(se),c.push(ee)}function be(re,se,ee){ct(re),ct(se),ct(ee);const j=s.length/3,Z=_.generateTopUV(n,s,j-3,j-2,j-1);U(Z[0]),U(Z[1]),U(Z[2])}function et(re,se,ee,j){ct(re),ct(se),ct(j),ct(se),ct(ee),ct(j);const Z=s.length/3,X=_.generateSideWallUV(n,s,Z-6,Z-3,Z-2,Z-1);U(X[0]),U(X[1]),U(X[3]),U(X[1]),U(X[2]),U(X[3])}function ct(re){s.push(c[re*3+0]),s.push(c[re*3+1]),s.push(c[re*3+2])}function U(re){r.push(re.x),r.push(re.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON(),t=this.parameters.shapes,n=this.parameters.options;return xd(t,n,e)}static fromJSON(e,t){const n=[];for(let r=0,o=e.shapes.length;r<o;r++){const a=t[e.shapes[r]];n.push(a)}const s=e.options.extrudePath;return s!==void 0&&(e.options.extrudePath=new Ia[s.type]().fromJSON(s)),new xi(n,e.options)}}const _d={generateTopUV:function(i,e,t,n,s){const r=e[t*3],o=e[t*3+1],a=e[n*3],c=e[n*3+1],l=e[s*3],h=e[s*3+1];return[new fe(r,o),new fe(a,c),new fe(l,h)]},generateSideWallUV:function(i,e,t,n,s,r){const o=e[t*3],a=e[t*3+1],c=e[t*3+2],l=e[n*3],h=e[n*3+1],u=e[n*3+2],f=e[s*3],p=e[s*3+1],g=e[s*3+2],x=e[r*3],m=e[r*3+1],d=e[r*3+2];return Math.abs(a-h)<Math.abs(o-l)?[new fe(o,1-c),new fe(l,1-u),new fe(f,1-g),new fe(x,1-d)]:[new fe(a,1-c),new fe(h,1-u),new fe(p,1-g),new fe(m,1-d)]}};function xd(i,e,t){if(t.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){const r=i[n];t.shapes.push(r.uuid)}else t.shapes.push(i.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}class Ls extends Xr{constructor(e=1,t=0){const n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new Ls(e.radius,e.detail)}}class el extends Xr{constructor(e=1,t=0){const n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,s,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new el(e.radius,e.detail)}}class Zt extends At{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};const r=e/2,o=t/2,a=Math.floor(n),c=Math.floor(s),l=a+1,h=c+1,u=e/a,f=t/c,p=[],g=[],x=[],m=[];for(let d=0;d<h;d++){const _=d*f-o;for(let E=0;E<l;E++){const v=E*u-r;g.push(v,-_,0),x.push(0,0,1),m.push(E/a),m.push(1-d/c)}}for(let d=0;d<c;d++)for(let _=0;_<a;_++){const E=_+l*d,v=_+l*(d+1),C=_+1+l*(d+1),P=_+1+l*d;p.push(E,v,P),p.push(v,C,P)}this.setIndex(p),this.setAttribute("position",new dt(g,3)),this.setAttribute("normal",new dt(x,3)),this.setAttribute("uv",new dt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Zt(e.width,e.height,e.widthSegments,e.heightSegments)}}class Bn extends At{constructor(e=new jn([new fe(0,.5),new fe(-.5,-.5),new fe(.5,-.5)]),t=12){super(),this.type="ShapeGeometry",this.parameters={shapes:e,curveSegments:t};const n=[],s=[],r=[],o=[];let a=0,c=0;if(Array.isArray(e)===!1)l(e);else for(let h=0;h<e.length;h++)l(e[h]),this.addGroup(a,c,h),a+=c,c=0;this.setIndex(n),this.setAttribute("position",new dt(s,3)),this.setAttribute("normal",new dt(r,3)),this.setAttribute("uv",new dt(o,2));function l(h){const u=s.length/3,f=h.extractPoints(t);let p=f.shape;const g=f.holes;zn.isClockWise(p)===!1&&(p=p.reverse());for(let m=0,d=g.length;m<d;m++){const _=g[m];zn.isClockWise(_)===!0&&(g[m]=_.reverse())}const x=zn.triangulateShape(p,g);for(let m=0,d=g.length;m<d;m++){const _=g[m];p=p.concat(_)}for(let m=0,d=p.length;m<d;m++){const _=p[m];s.push(_.x,_.y,0),r.push(0,0,1),o.push(_.x,_.y)}for(let m=0,d=x.length;m<d;m++){const _=x[m],E=_[0]+u,v=_[1]+u,C=_[2]+u;n.push(E,v,C),c+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON(),t=this.parameters.shapes;return vd(t,e)}static fromJSON(e,t){const n=[];for(let s=0,r=e.shapes.length;s<r;s++){const o=t[e.shapes[s]];n.push(o)}return new Bn(n,e.curveSegments)}}function vd(i,e){if(e.shapes=[],Array.isArray(i))for(let t=0,n=i.length;t<n;t++){const s=i[t];e.shapes.push(s.uuid)}else e.shapes.push(i.uuid);return e}class Zn extends At{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));const c=Math.min(o+a,Math.PI);let l=0;const h=[],u=new D,f=new D,p=[],g=[],x=[],m=[];for(let d=0;d<=n;d++){const _=[],E=d/n;let v=0;d===0&&o===0?v=.5/t:d===n&&c===Math.PI&&(v=-.5/t);for(let C=0;C<=t;C++){const P=C/t;u.x=-e*Math.cos(s+P*r)*Math.sin(o+E*a),u.y=e*Math.cos(o+E*a),u.z=e*Math.sin(s+P*r)*Math.sin(o+E*a),g.push(u.x,u.y,u.z),f.copy(u).normalize(),x.push(f.x,f.y,f.z),m.push(P+v,1-E),_.push(l++)}h.push(_)}for(let d=0;d<n;d++)for(let _=0;_<t;_++){const E=h[d][_+1],v=h[d][_],C=h[d+1][_],P=h[d+1][_+1];(d!==0||o>0)&&p.push(E,v,P),(d!==n-1||c<Math.PI)&&p.push(v,C,P)}this.setIndex(p),this.setAttribute("position",new dt(g,3)),this.setAttribute("normal",new dt(x,3)),this.setAttribute("uv",new dt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Zn(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}class Ei extends At{constructor(e=1,t=.4,n=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:s,arc:r},n=Math.floor(n),s=Math.floor(s);const o=[],a=[],c=[],l=[],h=new D,u=new D,f=new D;for(let p=0;p<=n;p++)for(let g=0;g<=s;g++){const x=g/s*r,m=p/n*Math.PI*2;u.x=(e+t*Math.cos(m))*Math.cos(x),u.y=(e+t*Math.cos(m))*Math.sin(x),u.z=t*Math.sin(m),a.push(u.x,u.y,u.z),h.x=e*Math.cos(x),h.y=e*Math.sin(x),f.subVectors(u,h).normalize(),c.push(f.x,f.y,f.z),l.push(g/s),l.push(p/n)}for(let p=1;p<=n;p++)for(let g=1;g<=s;g++){const x=(s+1)*p+g-1,m=(s+1)*(p-1)+g-1,d=(s+1)*(p-1)+g,_=(s+1)*p+g;o.push(x,m,_),o.push(m,d,_)}this.setIndex(o),this.setAttribute("position",new dt(a,3)),this.setAttribute("normal",new dt(c,3)),this.setAttribute("uv",new dt(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ei(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}}class Xe extends ri{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ne(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ne(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=sh,this.normalScale=new fe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Xt,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class ns extends Xe{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new fe(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return it(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new Ne(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Ne(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Ne(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}}class yd extends ri{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=qu,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class Md extends ri{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}class tl extends Lt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ne(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}}class Sd extends tl{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Lt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ne(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}}const Co=new lt,rc=new D,oc=new D;class Ch{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new fe(512,512),this.mapType=Rn,this.map=null,this.mapPass=null,this.matrix=new lt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ka,this._frameExtents=new fe(1,1),this._viewportCount=1,this._viewports=[new xt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera,n=this.matrix;rc.setFromMatrixPosition(e.matrixWorld),t.position.copy(rc),oc.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(oc),t.updateMatrixWorld(),Co.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Co,t.coordinateSystem,t.reversedDepth),t.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Co)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const ac=new lt,bs=new D,Ro=new D;class Ed extends Ch{constructor(){super(new Jt(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new fe(4,2),this._viewportCount=6,this._viewports=[new xt(2,1,1,1),new xt(0,1,1,1),new xt(3,1,1,1),new xt(1,1,1,1),new xt(3,0,1,1),new xt(1,0,1,1)],this._cubeDirections=[new D(1,0,0),new D(-1,0,0),new D(0,0,1),new D(0,0,-1),new D(0,1,0),new D(0,-1,0)],this._cubeUps=[new D(0,1,0),new D(0,1,0),new D(0,1,0),new D(0,1,0),new D(0,0,1),new D(0,0,-1)]}updateMatrices(e,t=0){const n=this.camera,s=this.matrix,r=e.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),bs.setFromMatrixPosition(e.matrixWorld),n.position.copy(bs),Ro.copy(n.position),Ro.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(Ro),n.updateMatrixWorld(),s.makeTranslation(-bs.x,-bs.y,-bs.z),ac.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(ac,n.coordinateSystem,n.reversedDepth)}}class lc extends tl{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new Ed}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}}class nl extends dh{constructor(e=-1,t=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=n-e,o=n+e,a=s+t,c=s-t;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=h*this.view.offsetY,c=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class bd extends Ch{constructor(){super(new nl(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class wd extends tl{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Lt.DEFAULT_UP),this.updateMatrix(),this.target=new Lt,this.shadow=new bd}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}class Td extends Jt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}}function cc(i,e,t,n){const s=Ad(n);switch(t){case th:return i*e;case Wa:return i*e/s.components*s.byteLength;case Xa:return i*e/s.components*s.byteLength;case ih:return i*e*2/s.components*s.byteLength;case qa:return i*e*2/s.components*s.byteLength;case nh:return i*e*3/s.components*s.byteLength;case yn:return i*e*4/s.components*s.byteLength;case Ya:return i*e*4/s.components*s.byteLength;case Cr:case Rr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Pr:case Lr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case ta:case ia:return Math.max(i,16)*Math.max(e,8)/4;case ea:case na:return Math.max(i,8)*Math.max(e,8)/2;case sa:case ra:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case oa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case aa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case la:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case ca:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case ha:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case ua:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case fa:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case da:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case pa:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case ma:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case ga:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case _a:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case xa:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case va:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case ya:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Ma:case Sa:case Ea:return Math.ceil(i/4)*Math.ceil(e/4)*16;case ba:case wa:return Math.ceil(i/4)*Math.ceil(e/4)*8;case Ta:case Aa:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Ad(i){switch(i){case Rn:case Kc:return{byteLength:1,components:1};case Ns:case jc:case Vs:return{byteLength:2,components:1};case Ga:case Va:return{byteLength:2,components:4};case Ti:case Ha:case An:return{byteLength:4,components:1};case Qc:case eh:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:ka}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=ka);/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Rh(){let i=null,e=!1,t=null,n=null;function s(r,o){t(r,o),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function Cd(i){const e=new WeakMap;function t(a,c){const l=a.array,h=a.usage,u=l.byteLength,f=i.createBuffer();i.bindBuffer(c,f),i.bufferData(c,l,h),a.onUploadCallback();let p;if(l instanceof Float32Array)p=i.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)p=i.HALF_FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?p=i.HALF_FLOAT:p=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)p=i.SHORT;else if(l instanceof Uint32Array)p=i.UNSIGNED_INT;else if(l instanceof Int32Array)p=i.INT;else if(l instanceof Int8Array)p=i.BYTE;else if(l instanceof Uint8Array)p=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)p=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:f,type:p,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,c,l){const h=c.array,u=c.updateRanges;if(i.bindBuffer(l,a),u.length===0)i.bufferSubData(l,0,h);else{u.sort((p,g)=>p.start-g.start);let f=0;for(let p=1;p<u.length;p++){const g=u[f],x=u[p];x.start<=g.start+g.count+1?g.count=Math.max(g.count,x.start+x.count-g.start):(++f,u[f]=x)}u.length=f+1;for(let p=0,g=u.length;p<g;p++){const x=u[p];i.bufferSubData(l,x.start*h.BYTES_PER_ELEMENT,h,x.start,x.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);const c=e.get(a);c&&(i.deleteBuffer(c.buffer),e.delete(a))}function o(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){const h=e.get(a);(!h||h.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}const l=e.get(a);if(l===void 0)e.set(a,t(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,a,c),l.version=a.version}}return{get:s,remove:r,update:o}}var Rd=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Pd=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Ld=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Id=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Dd=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Ud=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Nd=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Fd=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Od=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Bd=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,zd=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,kd=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Hd=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Gd=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Vd=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Wd=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Xd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,qd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Yd=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,$d=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Jd=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Zd=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Kd=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,jd=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Qd=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,ep=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,tp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,np=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,ip=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,sp=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,rp="gl_FragColor = linearToOutputTexel( gl_FragColor );",op=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,ap=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,lp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,cp=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,hp=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,up=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,dp=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,pp=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,mp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gp=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,_p=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,xp=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,vp=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,yp=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Mp=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Sp=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Ep=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,bp=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,wp=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Tp=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Ap=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Cp=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Rp=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Pp=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Lp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Ip=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Dp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Up=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Np=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Fp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Op=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Bp=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,zp=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,kp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Hp=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Gp=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Vp=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Wp=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Xp=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,qp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Yp=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,$p=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Jp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Zp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Kp=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,jp=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Qp=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,em=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,tm=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,nm=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,im=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,sm=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,rm=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,om=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,am=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,lm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,cm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,hm=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,um=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,fm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,dm=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,pm=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,mm=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,gm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,_m=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,xm=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,vm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,ym=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Mm=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Sm=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Em=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,bm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,wm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Tm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Am=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Cm=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Rm=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Pm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Lm=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Im=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Dm=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Um=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Nm=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Fm=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Om=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Bm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,zm=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,km=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Hm=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Gm=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Vm=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Wm=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Xm=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,qm=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Ym=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,$m=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Jm=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Zm=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Km=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,jm=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Qm=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,e0=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,t0=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,n0=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,i0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,s0=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,r0=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,o0=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,a0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,tt={alphahash_fragment:Rd,alphahash_pars_fragment:Pd,alphamap_fragment:Ld,alphamap_pars_fragment:Id,alphatest_fragment:Dd,alphatest_pars_fragment:Ud,aomap_fragment:Nd,aomap_pars_fragment:Fd,batching_pars_vertex:Od,batching_vertex:Bd,begin_vertex:zd,beginnormal_vertex:kd,bsdfs:Hd,iridescence_fragment:Gd,bumpmap_pars_fragment:Vd,clipping_planes_fragment:Wd,clipping_planes_pars_fragment:Xd,clipping_planes_pars_vertex:qd,clipping_planes_vertex:Yd,color_fragment:$d,color_pars_fragment:Jd,color_pars_vertex:Zd,color_vertex:Kd,common:jd,cube_uv_reflection_fragment:Qd,defaultnormal_vertex:ep,displacementmap_pars_vertex:tp,displacementmap_vertex:np,emissivemap_fragment:ip,emissivemap_pars_fragment:sp,colorspace_fragment:rp,colorspace_pars_fragment:op,envmap_fragment:ap,envmap_common_pars_fragment:lp,envmap_pars_fragment:cp,envmap_pars_vertex:hp,envmap_physical_pars_fragment:Mp,envmap_vertex:up,fog_vertex:fp,fog_pars_vertex:dp,fog_fragment:pp,fog_pars_fragment:mp,gradientmap_pars_fragment:gp,lightmap_pars_fragment:_p,lights_lambert_fragment:xp,lights_lambert_pars_fragment:vp,lights_pars_begin:yp,lights_toon_fragment:Sp,lights_toon_pars_fragment:Ep,lights_phong_fragment:bp,lights_phong_pars_fragment:wp,lights_physical_fragment:Tp,lights_physical_pars_fragment:Ap,lights_fragment_begin:Cp,lights_fragment_maps:Rp,lights_fragment_end:Pp,logdepthbuf_fragment:Lp,logdepthbuf_pars_fragment:Ip,logdepthbuf_pars_vertex:Dp,logdepthbuf_vertex:Up,map_fragment:Np,map_pars_fragment:Fp,map_particle_fragment:Op,map_particle_pars_fragment:Bp,metalnessmap_fragment:zp,metalnessmap_pars_fragment:kp,morphinstance_vertex:Hp,morphcolor_vertex:Gp,morphnormal_vertex:Vp,morphtarget_pars_vertex:Wp,morphtarget_vertex:Xp,normal_fragment_begin:qp,normal_fragment_maps:Yp,normal_pars_fragment:$p,normal_pars_vertex:Jp,normal_vertex:Zp,normalmap_pars_fragment:Kp,clearcoat_normal_fragment_begin:jp,clearcoat_normal_fragment_maps:Qp,clearcoat_pars_fragment:em,iridescence_pars_fragment:tm,opaque_fragment:nm,packing:im,premultiplied_alpha_fragment:sm,project_vertex:rm,dithering_fragment:om,dithering_pars_fragment:am,roughnessmap_fragment:lm,roughnessmap_pars_fragment:cm,shadowmap_pars_fragment:hm,shadowmap_pars_vertex:um,shadowmap_vertex:fm,shadowmask_pars_fragment:dm,skinbase_vertex:pm,skinning_pars_vertex:mm,skinning_vertex:gm,skinnormal_vertex:_m,specularmap_fragment:xm,specularmap_pars_fragment:vm,tonemapping_fragment:ym,tonemapping_pars_fragment:Mm,transmission_fragment:Sm,transmission_pars_fragment:Em,uv_pars_fragment:bm,uv_pars_vertex:wm,uv_vertex:Tm,worldpos_vertex:Am,background_vert:Cm,background_frag:Rm,backgroundCube_vert:Pm,backgroundCube_frag:Lm,cube_vert:Im,cube_frag:Dm,depth_vert:Um,depth_frag:Nm,distanceRGBA_vert:Fm,distanceRGBA_frag:Om,equirect_vert:Bm,equirect_frag:zm,linedashed_vert:km,linedashed_frag:Hm,meshbasic_vert:Gm,meshbasic_frag:Vm,meshlambert_vert:Wm,meshlambert_frag:Xm,meshmatcap_vert:qm,meshmatcap_frag:Ym,meshnormal_vert:$m,meshnormal_frag:Jm,meshphong_vert:Zm,meshphong_frag:Km,meshphysical_vert:jm,meshphysical_frag:Qm,meshtoon_vert:e0,meshtoon_frag:t0,points_vert:n0,points_frag:i0,shadow_vert:s0,shadow_frag:r0,sprite_vert:o0,sprite_frag:a0},ye={common:{diffuse:{value:new Ne(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Qe},alphaMap:{value:null},alphaMapTransform:{value:new Qe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Qe}},envmap:{envMap:{value:null},envMapRotation:{value:new Qe},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Qe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Qe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Qe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Qe},normalScale:{value:new fe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Qe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Qe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Qe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Qe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ne(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ne(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Qe},alphaTest:{value:0},uvTransform:{value:new Qe}},sprite:{diffuse:{value:new Ne(16777215)},opacity:{value:1},center:{value:new fe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Qe},alphaMap:{value:null},alphaMapTransform:{value:new Qe},alphaTest:{value:0}}},Sn={basic:{uniforms:Vt([ye.common,ye.specularmap,ye.envmap,ye.aomap,ye.lightmap,ye.fog]),vertexShader:tt.meshbasic_vert,fragmentShader:tt.meshbasic_frag},lambert:{uniforms:Vt([ye.common,ye.specularmap,ye.envmap,ye.aomap,ye.lightmap,ye.emissivemap,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.fog,ye.lights,{emissive:{value:new Ne(0)}}]),vertexShader:tt.meshlambert_vert,fragmentShader:tt.meshlambert_frag},phong:{uniforms:Vt([ye.common,ye.specularmap,ye.envmap,ye.aomap,ye.lightmap,ye.emissivemap,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.fog,ye.lights,{emissive:{value:new Ne(0)},specular:{value:new Ne(1118481)},shininess:{value:30}}]),vertexShader:tt.meshphong_vert,fragmentShader:tt.meshphong_frag},standard:{uniforms:Vt([ye.common,ye.envmap,ye.aomap,ye.lightmap,ye.emissivemap,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.roughnessmap,ye.metalnessmap,ye.fog,ye.lights,{emissive:{value:new Ne(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:tt.meshphysical_vert,fragmentShader:tt.meshphysical_frag},toon:{uniforms:Vt([ye.common,ye.aomap,ye.lightmap,ye.emissivemap,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.gradientmap,ye.fog,ye.lights,{emissive:{value:new Ne(0)}}]),vertexShader:tt.meshtoon_vert,fragmentShader:tt.meshtoon_frag},matcap:{uniforms:Vt([ye.common,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.fog,{matcap:{value:null}}]),vertexShader:tt.meshmatcap_vert,fragmentShader:tt.meshmatcap_frag},points:{uniforms:Vt([ye.points,ye.fog]),vertexShader:tt.points_vert,fragmentShader:tt.points_frag},dashed:{uniforms:Vt([ye.common,ye.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:tt.linedashed_vert,fragmentShader:tt.linedashed_frag},depth:{uniforms:Vt([ye.common,ye.displacementmap]),vertexShader:tt.depth_vert,fragmentShader:tt.depth_frag},normal:{uniforms:Vt([ye.common,ye.bumpmap,ye.normalmap,ye.displacementmap,{opacity:{value:1}}]),vertexShader:tt.meshnormal_vert,fragmentShader:tt.meshnormal_frag},sprite:{uniforms:Vt([ye.sprite,ye.fog]),vertexShader:tt.sprite_vert,fragmentShader:tt.sprite_frag},background:{uniforms:{uvTransform:{value:new Qe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:tt.background_vert,fragmentShader:tt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Qe}},vertexShader:tt.backgroundCube_vert,fragmentShader:tt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:tt.cube_vert,fragmentShader:tt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:tt.equirect_vert,fragmentShader:tt.equirect_frag},distanceRGBA:{uniforms:Vt([ye.common,ye.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:tt.distanceRGBA_vert,fragmentShader:tt.distanceRGBA_frag},shadow:{uniforms:Vt([ye.lights,ye.fog,{color:{value:new Ne(0)},opacity:{value:1}}]),vertexShader:tt.shadow_vert,fragmentShader:tt.shadow_frag}};Sn.physical={uniforms:Vt([Sn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Qe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Qe},clearcoatNormalScale:{value:new fe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Qe},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Qe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Qe},sheen:{value:0},sheenColor:{value:new Ne(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Qe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Qe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Qe},transmissionSamplerSize:{value:new fe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Qe},attenuationDistance:{value:0},attenuationColor:{value:new Ne(0)},specularColor:{value:new Ne(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Qe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Qe},anisotropyVector:{value:new fe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Qe}}]),vertexShader:tt.meshphysical_vert,fragmentShader:tt.meshphysical_frag};const wr={r:0,b:0,g:0},di=new Xt,l0=new lt;function c0(i,e,t,n,s,r,o){const a=new Ne(0);let c=r===!0?0:1,l,h,u=null,f=0,p=null;function g(E){let v=E.isScene===!0?E.background:null;return v&&v.isTexture&&(v=(E.backgroundBlurriness>0?t:e).get(v)),v}function x(E){let v=!1;const C=g(E);C===null?d(a,c):C&&C.isColor&&(d(C,1),v=!0);const P=i.xr.getEnvironmentBlendMode();P==="additive"?n.buffers.color.setClear(0,0,0,1,o):P==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||v)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function m(E,v){const C=g(v);C&&(C.isCubeTexture||C.mapping===Wr)?(h===void 0&&(h=new Re(new oi(1,1,1),new si({name:"BackgroundCubeMaterial",uniforms:as(Sn.backgroundCube.uniforms),vertexShader:Sn.backgroundCube.vertexShader,fragmentShader:Sn.backgroundCube.fragmentShader,side:qt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(P,A,L){this.matrixWorld.copyPosition(L.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),di.copy(v.backgroundRotation),di.x*=-1,di.y*=-1,di.z*=-1,C.isCubeTexture&&C.isRenderTargetTexture===!1&&(di.y*=-1,di.z*=-1),h.material.uniforms.envMap.value=C,h.material.uniforms.flipEnvMap.value=C.isCubeTexture&&C.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=v.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(l0.makeRotationFromEuler(di)),h.material.toneMapped=ut.getTransfer(C.colorSpace)!==gt,(u!==C||f!==C.version||p!==i.toneMapping)&&(h.material.needsUpdate=!0,u=C,f=C.version,p=i.toneMapping),h.layers.enableAll(),E.unshift(h,h.geometry,h.material,0,0,null)):C&&C.isTexture&&(l===void 0&&(l=new Re(new Zt(2,2),new si({name:"BackgroundMaterial",uniforms:as(Sn.background.uniforms),vertexShader:Sn.background.vertexShader,fragmentShader:Sn.background.fragmentShader,side:ii,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=C,l.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,l.material.toneMapped=ut.getTransfer(C.colorSpace)!==gt,C.matrixAutoUpdate===!0&&C.updateMatrix(),l.material.uniforms.uvTransform.value.copy(C.matrix),(u!==C||f!==C.version||p!==i.toneMapping)&&(l.material.needsUpdate=!0,u=C,f=C.version,p=i.toneMapping),l.layers.enableAll(),E.unshift(l,l.geometry,l.material,0,0,null))}function d(E,v){E.getRGB(wr,fh(i)),n.buffers.color.setClear(wr.r,wr.g,wr.b,v,o)}function _(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(E,v=1){a.set(E),c=v,d(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(E){c=E,d(a,c)},render:x,addToRenderList:m,dispose:_}}function h0(i,e){const t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null);let r=s,o=!1;function a(M,b,R,I,N){let F=!1;const B=u(I,R,b);r!==B&&(r=B,l(r.object)),F=p(M,I,R,N),F&&g(M,I,R,N),N!==null&&e.update(N,i.ELEMENT_ARRAY_BUFFER),(F||o)&&(o=!1,v(M,b,R,I),N!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(N).buffer))}function c(){return i.createVertexArray()}function l(M){return i.bindVertexArray(M)}function h(M){return i.deleteVertexArray(M)}function u(M,b,R){const I=R.wireframe===!0;let N=n[M.id];N===void 0&&(N={},n[M.id]=N);let F=N[b.id];F===void 0&&(F={},N[b.id]=F);let B=F[I];return B===void 0&&(B=f(c()),F[I]=B),B}function f(M){const b=[],R=[],I=[];for(let N=0;N<t;N++)b[N]=0,R[N]=0,I[N]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:b,enabledAttributes:R,attributeDivisors:I,object:M,attributes:{},index:null}}function p(M,b,R,I){const N=r.attributes,F=b.attributes;let B=0;const q=R.getAttributes();for(const k in q)if(q[k].location>=0){const oe=N[k];let me=F[k];if(me===void 0&&(k==="instanceMatrix"&&M.instanceMatrix&&(me=M.instanceMatrix),k==="instanceColor"&&M.instanceColor&&(me=M.instanceColor)),oe===void 0||oe.attribute!==me||me&&oe.data!==me.data)return!0;B++}return r.attributesNum!==B||r.index!==I}function g(M,b,R,I){const N={},F=b.attributes;let B=0;const q=R.getAttributes();for(const k in q)if(q[k].location>=0){let oe=F[k];oe===void 0&&(k==="instanceMatrix"&&M.instanceMatrix&&(oe=M.instanceMatrix),k==="instanceColor"&&M.instanceColor&&(oe=M.instanceColor));const me={};me.attribute=oe,oe&&oe.data&&(me.data=oe.data),N[k]=me,B++}r.attributes=N,r.attributesNum=B,r.index=I}function x(){const M=r.newAttributes;for(let b=0,R=M.length;b<R;b++)M[b]=0}function m(M){d(M,0)}function d(M,b){const R=r.newAttributes,I=r.enabledAttributes,N=r.attributeDivisors;R[M]=1,I[M]===0&&(i.enableVertexAttribArray(M),I[M]=1),N[M]!==b&&(i.vertexAttribDivisor(M,b),N[M]=b)}function _(){const M=r.newAttributes,b=r.enabledAttributes;for(let R=0,I=b.length;R<I;R++)b[R]!==M[R]&&(i.disableVertexAttribArray(R),b[R]=0)}function E(M,b,R,I,N,F,B){B===!0?i.vertexAttribIPointer(M,b,R,N,F):i.vertexAttribPointer(M,b,R,I,N,F)}function v(M,b,R,I){x();const N=I.attributes,F=R.getAttributes(),B=b.defaultAttributeValues;for(const q in F){const k=F[q];if(k.location>=0){let Q=N[q];if(Q===void 0&&(q==="instanceMatrix"&&M.instanceMatrix&&(Q=M.instanceMatrix),q==="instanceColor"&&M.instanceColor&&(Q=M.instanceColor)),Q!==void 0){const oe=Q.normalized,me=Q.itemSize,Fe=e.get(Q);if(Fe===void 0)continue;const Ye=Fe.buffer,je=Fe.type,$e=Fe.bytesPerElement,K=je===i.INT||je===i.UNSIGNED_INT||Q.gpuType===Ha;if(Q.isInterleavedBufferAttribute){const ae=Q.data,Ee=ae.stride,Ue=Q.offset;if(ae.isInstancedInterleavedBuffer){for(let be=0;be<k.locationSize;be++)d(k.location+be,ae.meshPerAttribute);M.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=ae.meshPerAttribute*ae.count)}else for(let be=0;be<k.locationSize;be++)m(k.location+be);i.bindBuffer(i.ARRAY_BUFFER,Ye);for(let be=0;be<k.locationSize;be++)E(k.location+be,me/k.locationSize,je,oe,Ee*$e,(Ue+me/k.locationSize*be)*$e,K)}else{if(Q.isInstancedBufferAttribute){for(let ae=0;ae<k.locationSize;ae++)d(k.location+ae,Q.meshPerAttribute);M.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=Q.meshPerAttribute*Q.count)}else for(let ae=0;ae<k.locationSize;ae++)m(k.location+ae);i.bindBuffer(i.ARRAY_BUFFER,Ye);for(let ae=0;ae<k.locationSize;ae++)E(k.location+ae,me/k.locationSize,je,oe,me*$e,me/k.locationSize*ae*$e,K)}}else if(B!==void 0){const oe=B[q];if(oe!==void 0)switch(oe.length){case 2:i.vertexAttrib2fv(k.location,oe);break;case 3:i.vertexAttrib3fv(k.location,oe);break;case 4:i.vertexAttrib4fv(k.location,oe);break;default:i.vertexAttrib1fv(k.location,oe)}}}}_()}function C(){L();for(const M in n){const b=n[M];for(const R in b){const I=b[R];for(const N in I)h(I[N].object),delete I[N];delete b[R]}delete n[M]}}function P(M){if(n[M.id]===void 0)return;const b=n[M.id];for(const R in b){const I=b[R];for(const N in I)h(I[N].object),delete I[N];delete b[R]}delete n[M.id]}function A(M){for(const b in n){const R=n[b];if(R[M.id]===void 0)continue;const I=R[M.id];for(const N in I)h(I[N].object),delete I[N];delete R[M.id]}}function L(){y(),o=!0,r!==s&&(r=s,l(r.object))}function y(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:L,resetDefaultState:y,dispose:C,releaseStatesOfGeometry:P,releaseStatesOfProgram:A,initAttributes:x,enableAttribute:m,disableUnusedAttributes:_}}function u0(i,e,t){let n;function s(l){n=l}function r(l,h){i.drawArrays(n,l,h),t.update(h,n,1)}function o(l,h,u){u!==0&&(i.drawArraysInstanced(n,l,h,u),t.update(h,n,u))}function a(l,h,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,h,0,u);let p=0;for(let g=0;g<u;g++)p+=h[g];t.update(p,n,1)}function c(l,h,u,f){if(u===0)return;const p=e.get("WEBGL_multi_draw");if(p===null)for(let g=0;g<l.length;g++)o(l[g],h[g],f[g]);else{p.multiDrawArraysInstancedWEBGL(n,l,0,h,0,f,0,u);let g=0;for(let x=0;x<u;x++)g+=h[x]*f[x];t.update(g,n,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=c}function f0(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){const A=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(A){return!(A!==yn&&n.convert(A)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(A){const L=A===Vs&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(A!==Rn&&n.convert(A)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&A!==An&&!L)}function c(A){if(A==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp";const h=c(l);h!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);const u=t.logarithmicDepthBuffer===!0,f=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),p=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),d=i.getParameter(i.MAX_VERTEX_ATTRIBS),_=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),E=i.getParameter(i.MAX_VARYING_VECTORS),v=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),C=g>0,P=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:u,reversedDepthBuffer:f,maxTextures:p,maxVertexTextures:g,maxTextureSize:x,maxCubemapSize:m,maxAttributes:d,maxVertexUniforms:_,maxVaryings:E,maxFragmentUniforms:v,vertexTextures:C,maxSamples:P}}function d0(i){const e=this;let t=null,n=0,s=!1,r=!1;const o=new mi,a=new Qe,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){const p=u.length!==0||f||n!==0||s;return s=f,n=u.length,p},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){t=h(u,f,0)},this.setState=function(u,f,p){const g=u.clippingPlanes,x=u.clipIntersection,m=u.clipShadows,d=i.get(u);if(!s||g===null||g.length===0||r&&!m)r?h(null):l();else{const _=r?0:n,E=_*4;let v=d.clippingState||null;c.value=v,v=h(g,f,E,p);for(let C=0;C!==E;++C)v[C]=t[C];d.clippingState=v,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=_}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(u,f,p,g){const x=u!==null?u.length:0;let m=null;if(x!==0){if(m=c.value,g!==!0||m===null){const d=p+x*4,_=f.matrixWorldInverse;a.getNormalMatrix(_),(m===null||m.length<d)&&(m=new Float32Array(d));for(let E=0,v=p;E!==x;++E,v+=4)o.copy(u[E]).applyMatrix4(_,a),o.normal.toArray(m,v),m[v+3]=o.constant}c.value=m,c.needsUpdate=!0}return e.numPlanes=x,e.numIntersection=0,m}}function p0(i){let e=new WeakMap;function t(o,a){return a===Nr?o.mapping=ss:a===jo&&(o.mapping=rs),o}function n(o){if(o&&o.isTexture){const a=o.mapping;if(a===Nr||a===jo)if(e.has(o)){const c=e.get(o).texture;return t(c,o.mapping)}else{const c=o.image;if(c&&c.height>0){const l=new Cf(c.height);return l.fromEquirectangularTexture(i,o),e.set(o,l),o.addEventListener("dispose",s),t(l.texture,o.mapping)}else return null}}return o}function s(o){const a=o.target;a.removeEventListener("dispose",s);const c=e.get(a);c!==void 0&&(e.delete(a),c.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}const Qi=4,hc=[.125,.215,.35,.446,.526,.582],vi=20,Po=new nl,uc=new Ne;let Lo=null,Io=0,Do=0,Uo=!1;const gi=(1+Math.sqrt(5))/2,Zi=1/gi,fc=[new D(-gi,Zi,0),new D(gi,Zi,0),new D(-Zi,0,gi),new D(Zi,0,gi),new D(0,gi,-Zi),new D(0,gi,Zi),new D(-1,1,-1),new D(1,1,-1),new D(-1,1,1),new D(1,1,1)],m0=new D;class dc{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100,r={}){const{size:o=256,position:a=m0}=r;Lo=this._renderer.getRenderTarget(),Io=this._renderer.getActiveCubeFace(),Do=this._renderer.getActiveMipmapLevel(),Uo=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);const c=this._allocateTargets();return c.depthBuffer=!0,this._sceneToCubeUV(e,n,s,c,a),t>0&&this._blur(c,0,0,t),this._applyPMREM(c),this._cleanup(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=gc(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=mc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(Lo,Io,Do),this._renderer.xr.enabled=Uo,e.scissorTest=!1,Tr(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===ss||e.mapping===rs?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Lo=this._renderer.getRenderTarget(),Io=this._renderer.getActiveCubeFace(),Do=this._renderer.getActiveMipmapLevel(),Uo=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:Tn,minFilter:Tn,generateMipmaps:!1,type:Vs,format:yn,colorSpace:os,depthBuffer:!1},s=pc(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=pc(e,t,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=g0(r)),this._blurMaterial=_0(r,e,t)}return s}_compileMaterial(e){const t=new Re(this._lodPlanes[0],e);this._renderer.compile(t,Po)}_sceneToCubeUV(e,t,n,s,r){const c=new Jt(90,1,t,n),l=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,f=u.autoClear,p=u.toneMapping;u.getClearColor(uc),u.toneMapping=ti,u.autoClear=!1,u.state.buffers.depth.getReversed()&&(u.setRenderTarget(s),u.clearDepth(),u.setRenderTarget(null));const x=new nt({name:"PMREM.Background",side:qt,depthWrite:!1,depthTest:!1}),m=new Re(new oi,x);let d=!1;const _=e.background;_?_.isColor&&(x.color.copy(_),e.background=null,d=!0):(x.color.copy(uc),d=!0);for(let E=0;E<6;E++){const v=E%3;v===0?(c.up.set(0,l[E],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x+h[E],r.y,r.z)):v===1?(c.up.set(0,0,l[E]),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y+h[E],r.z)):(c.up.set(0,l[E],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y,r.z+h[E]));const C=this._cubeSize;Tr(s,v*C,E>2?C:0,C,C),u.setRenderTarget(s),d&&u.render(m,c),u.render(e,c)}m.geometry.dispose(),m.material.dispose(),u.toneMapping=p,u.autoClear=f,e.background=_}_textureToCubeUV(e,t){const n=this._renderer,s=e.mapping===ss||e.mapping===rs;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=gc()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=mc());const r=s?this._cubemapMaterial:this._equirectMaterial,o=new Re(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=e;const c=this._cubeSize;Tr(t,0,0,3*c,2*c),n.setRenderTarget(t),n.render(o,Po)}_applyPMREM(e){const t=this._renderer,n=t.autoClear;t.autoClear=!1;const s=this._lodPlanes.length;for(let r=1;r<s;r++){const o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=fc[(s-r-1)%fc.length];this._blur(e,r-1,r,o,a)}t.autoClear=n}_blur(e,t,n,s,r){const o=this._pingPongRenderTarget;this._halfBlur(e,o,t,n,s,"latitudinal",r),this._halfBlur(o,e,n,n,s,"longitudinal",r)}_halfBlur(e,t,n,s,r,o,a){const c=this._renderer,l=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,u=new Re(this._lodPlanes[s],l),f=l.uniforms,p=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*vi-1),x=r/g,m=isFinite(r)?1+Math.floor(h*x):vi;m>vi&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${vi}`);const d=[];let _=0;for(let A=0;A<vi;++A){const L=A/x,y=Math.exp(-L*L/2);d.push(y),A===0?_+=y:A<m&&(_+=2*y)}for(let A=0;A<d.length;A++)d[A]=d[A]/_;f.envMap.value=e.texture,f.samples.value=m,f.weights.value=d,f.latitudinal.value=o==="latitudinal",a&&(f.poleAxis.value=a);const{_lodMax:E}=this;f.dTheta.value=g,f.mipInt.value=E-n;const v=this._sizeLods[s],C=3*v*(s>E-Qi?s-E+Qi:0),P=4*(this._cubeSize-v);Tr(t,C,P,3*v,2*v),c.setRenderTarget(t),c.render(u,Po)}}function g0(i){const e=[],t=[],n=[];let s=i;const r=i-Qi+1+hc.length;for(let o=0;o<r;o++){const a=Math.pow(2,s);t.push(a);let c=1/a;o>i-Qi?c=hc[o-i+Qi-1]:o===0&&(c=0),n.push(c);const l=1/(a-2),h=-l,u=1+l,f=[h,h,u,h,u,u,h,h,u,u,h,u],p=6,g=6,x=3,m=2,d=1,_=new Float32Array(x*g*p),E=new Float32Array(m*g*p),v=new Float32Array(d*g*p);for(let P=0;P<p;P++){const A=P%3*2/3-1,L=P>2?0:-1,y=[A,L,0,A+2/3,L,0,A+2/3,L+1,0,A,L,0,A+2/3,L+1,0,A,L+1,0];_.set(y,x*g*P),E.set(f,m*g*P);const M=[P,P,P,P,P,P];v.set(M,d*g*P)}const C=new At;C.setAttribute("position",new Yt(_,x)),C.setAttribute("uv",new Yt(E,m)),C.setAttribute("faceIndex",new Yt(v,d)),e.push(C),s>Qi&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function pc(i,e,t){const n=new Ai(i,e,t);return n.texture.mapping=Wr,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Tr(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function _0(i,e,t){const n=new Float32Array(vi),s=new D(0,1,0);return new si({name:"SphericalGaussianBlur",defines:{n:vi,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:il(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:ei,depthTest:!1,depthWrite:!1})}function mc(){return new si({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:il(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:ei,depthTest:!1,depthWrite:!1})}function gc(){return new si({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:il(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:ei,depthTest:!1,depthWrite:!1})}function il(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function x0(i){let e=new WeakMap,t=null;function n(a){if(a&&a.isTexture){const c=a.mapping,l=c===Nr||c===jo,h=c===ss||c===rs;if(l||h){let u=e.get(a);const f=u!==void 0?u.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==f)return t===null&&(t=new dc(i)),u=l?t.fromEquirectangular(a,u):t.fromCubemap(a,u),u.texture.pmremVersion=a.pmremVersion,e.set(a,u),u.texture;if(u!==void 0)return u.texture;{const p=a.image;return l&&p&&p.height>0||h&&p&&s(p)?(t===null&&(t=new dc(i)),u=l?t.fromEquirectangular(a):t.fromCubemap(a),u.texture.pmremVersion=a.pmremVersion,e.set(a,u),a.addEventListener("dispose",r),u.texture):null}}}return a}function s(a){let c=0;const l=6;for(let h=0;h<l;h++)a[h]!==void 0&&c++;return c===l}function r(a){const c=a.target;c.removeEventListener("dispose",r);const l=e.get(c);l!==void 0&&(e.delete(c),l.dispose())}function o(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:o}}function v0(i){const e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){const s=t(n);return s===null&&zs("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function y0(i,e,t,n){const s={},r=new WeakMap;function o(u){const f=u.target;f.index!==null&&e.remove(f.index);for(const g in f.attributes)e.remove(f.attributes[g]);f.removeEventListener("dispose",o),delete s[f.id];const p=r.get(f);p&&(e.remove(p),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,t.memory.geometries--}function a(u,f){return s[f.id]===!0||(f.addEventListener("dispose",o),s[f.id]=!0,t.memory.geometries++),f}function c(u){const f=u.attributes;for(const p in f)e.update(f[p],i.ARRAY_BUFFER)}function l(u){const f=[],p=u.index,g=u.attributes.position;let x=0;if(p!==null){const _=p.array;x=p.version;for(let E=0,v=_.length;E<v;E+=3){const C=_[E+0],P=_[E+1],A=_[E+2];f.push(C,P,P,A,A,C)}}else if(g!==void 0){const _=g.array;x=g.version;for(let E=0,v=_.length/3-1;E<v;E+=3){const C=E+0,P=E+1,A=E+2;f.push(C,P,P,A,A,C)}}else return;const m=new(oh(f)?uh:hh)(f,1);m.version=x;const d=r.get(u);d&&e.remove(d),r.set(u,m)}function h(u){const f=r.get(u);if(f){const p=u.index;p!==null&&f.version<p.version&&l(u)}else l(u);return r.get(u)}return{get:a,update:c,getWireframeAttribute:h}}function M0(i,e,t){let n;function s(f){n=f}let r,o;function a(f){r=f.type,o=f.bytesPerElement}function c(f,p){i.drawElements(n,p,r,f*o),t.update(p,n,1)}function l(f,p,g){g!==0&&(i.drawElementsInstanced(n,p,r,f*o,g),t.update(p,n,g))}function h(f,p,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,p,0,r,f,0,g);let m=0;for(let d=0;d<g;d++)m+=p[d];t.update(m,n,1)}function u(f,p,g,x){if(g===0)return;const m=e.get("WEBGL_multi_draw");if(m===null)for(let d=0;d<f.length;d++)l(f[d]/o,p[d],x[d]);else{m.multiDrawElementsInstancedWEBGL(n,p,0,r,f,0,x,0,g);let d=0;for(let _=0;_<g;_++)d+=p[_]*x[_];t.update(d,n,1)}}this.setMode=s,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function S0(i){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(t.calls++,o){case i.TRIANGLES:t.triangles+=a*(r/3);break;case i.LINES:t.lines+=a*(r/2);break;case i.LINE_STRIP:t.lines+=a*(r-1);break;case i.LINE_LOOP:t.lines+=a*r;break;case i.POINTS:t.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function E0(i,e,t){const n=new WeakMap,s=new xt;function r(o,a,c){const l=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0;let f=n.get(a);if(f===void 0||f.count!==u){let M=function(){L.dispose(),n.delete(a),a.removeEventListener("dispose",M)};var p=M;f!==void 0&&f.texture.dispose();const g=a.morphAttributes.position!==void 0,x=a.morphAttributes.normal!==void 0,m=a.morphAttributes.color!==void 0,d=a.morphAttributes.position||[],_=a.morphAttributes.normal||[],E=a.morphAttributes.color||[];let v=0;g===!0&&(v=1),x===!0&&(v=2),m===!0&&(v=3);let C=a.attributes.position.count*v,P=1;C>e.maxTextureSize&&(P=Math.ceil(C/e.maxTextureSize),C=e.maxTextureSize);const A=new Float32Array(C*P*4*u),L=new ah(A,C,P,u);L.type=An,L.needsUpdate=!0;const y=v*4;for(let b=0;b<u;b++){const R=d[b],I=_[b],N=E[b],F=C*P*4*b;for(let B=0;B<R.count;B++){const q=B*y;g===!0&&(s.fromBufferAttribute(R,B),A[F+q+0]=s.x,A[F+q+1]=s.y,A[F+q+2]=s.z,A[F+q+3]=0),x===!0&&(s.fromBufferAttribute(I,B),A[F+q+4]=s.x,A[F+q+5]=s.y,A[F+q+6]=s.z,A[F+q+7]=0),m===!0&&(s.fromBufferAttribute(N,B),A[F+q+8]=s.x,A[F+q+9]=s.y,A[F+q+10]=s.z,A[F+q+11]=N.itemSize===4?s.w:1)}}f={count:u,texture:L,size:new fe(C,P)},n.set(a,f),a.addEventListener("dispose",M)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",o.morphTexture,t);else{let g=0;for(let m=0;m<l.length;m++)g+=l[m];const x=a.morphTargetsRelative?1:1-g;c.getUniforms().setValue(i,"morphTargetBaseInfluence",x),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",f.texture,t),c.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function b0(i,e,t,n){let s=new WeakMap;function r(c){const l=n.render.frame,h=c.geometry,u=e.get(c,h);if(s.get(u)!==l&&(e.update(u),s.set(u,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),s.get(c)!==l&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){const f=c.skeleton;s.get(f)!==l&&(f.update(),s.set(f,l))}return u}function o(){s=new WeakMap}function a(c){const l=c.target;l.removeEventListener("dispose",a),t.remove(l.instanceMatrix),l.instanceColor!==null&&t.remove(l.instanceColor)}return{update:r,dispose:o}}const Ph=new kt,_c=new xh(1,1),Lh=new ah,Ih=new uf,Dh=new ph,xc=[],vc=[],yc=new Float32Array(16),Mc=new Float32Array(9),Sc=new Float32Array(4);function fs(i,e,t){const n=i[0];if(n<=0||n>0)return i;const s=e*t;let r=xc[s];if(r===void 0&&(r=new Float32Array(s),xc[s]=r),e!==0){n.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,i[o].toArray(r,a)}return r}function It(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Dt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function qr(i,e){let t=vc[e];t===void 0&&(t=new Int32Array(e),vc[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function w0(i,e){const t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function T0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(It(t,e))return;i.uniform2fv(this.addr,e),Dt(t,e)}}function A0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(It(t,e))return;i.uniform3fv(this.addr,e),Dt(t,e)}}function C0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(It(t,e))return;i.uniform4fv(this.addr,e),Dt(t,e)}}function R0(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(It(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Dt(t,e)}else{if(It(t,n))return;Sc.set(n),i.uniformMatrix2fv(this.addr,!1,Sc),Dt(t,n)}}function P0(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(It(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Dt(t,e)}else{if(It(t,n))return;Mc.set(n),i.uniformMatrix3fv(this.addr,!1,Mc),Dt(t,n)}}function L0(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(It(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Dt(t,e)}else{if(It(t,n))return;yc.set(n),i.uniformMatrix4fv(this.addr,!1,yc),Dt(t,n)}}function I0(i,e){const t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function D0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(It(t,e))return;i.uniform2iv(this.addr,e),Dt(t,e)}}function U0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(It(t,e))return;i.uniform3iv(this.addr,e),Dt(t,e)}}function N0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(It(t,e))return;i.uniform4iv(this.addr,e),Dt(t,e)}}function F0(i,e){const t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function O0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(It(t,e))return;i.uniform2uiv(this.addr,e),Dt(t,e)}}function B0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(It(t,e))return;i.uniform3uiv(this.addr,e),Dt(t,e)}}function z0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(It(t,e))return;i.uniform4uiv(this.addr,e),Dt(t,e)}}function k0(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(_c.compareFunction=rh,r=_c):r=Ph,t.setTexture2D(e||r,s)}function H0(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Ih,s)}function G0(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||Dh,s)}function V0(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Lh,s)}function W0(i){switch(i){case 5126:return w0;case 35664:return T0;case 35665:return A0;case 35666:return C0;case 35674:return R0;case 35675:return P0;case 35676:return L0;case 5124:case 35670:return I0;case 35667:case 35671:return D0;case 35668:case 35672:return U0;case 35669:case 35673:return N0;case 5125:return F0;case 36294:return O0;case 36295:return B0;case 36296:return z0;case 35678:case 36198:case 36298:case 36306:case 35682:return k0;case 35679:case 36299:case 36307:return H0;case 35680:case 36300:case 36308:case 36293:return G0;case 36289:case 36303:case 36311:case 36292:return V0}}function X0(i,e){i.uniform1fv(this.addr,e)}function q0(i,e){const t=fs(e,this.size,2);i.uniform2fv(this.addr,t)}function Y0(i,e){const t=fs(e,this.size,3);i.uniform3fv(this.addr,t)}function $0(i,e){const t=fs(e,this.size,4);i.uniform4fv(this.addr,t)}function J0(i,e){const t=fs(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function Z0(i,e){const t=fs(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function K0(i,e){const t=fs(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function j0(i,e){i.uniform1iv(this.addr,e)}function Q0(i,e){i.uniform2iv(this.addr,e)}function eg(i,e){i.uniform3iv(this.addr,e)}function tg(i,e){i.uniform4iv(this.addr,e)}function ng(i,e){i.uniform1uiv(this.addr,e)}function ig(i,e){i.uniform2uiv(this.addr,e)}function sg(i,e){i.uniform3uiv(this.addr,e)}function rg(i,e){i.uniform4uiv(this.addr,e)}function og(i,e,t){const n=this.cache,s=e.length,r=qr(t,s);It(n,r)||(i.uniform1iv(this.addr,r),Dt(n,r));for(let o=0;o!==s;++o)t.setTexture2D(e[o]||Ph,r[o])}function ag(i,e,t){const n=this.cache,s=e.length,r=qr(t,s);It(n,r)||(i.uniform1iv(this.addr,r),Dt(n,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||Ih,r[o])}function lg(i,e,t){const n=this.cache,s=e.length,r=qr(t,s);It(n,r)||(i.uniform1iv(this.addr,r),Dt(n,r));for(let o=0;o!==s;++o)t.setTextureCube(e[o]||Dh,r[o])}function cg(i,e,t){const n=this.cache,s=e.length,r=qr(t,s);It(n,r)||(i.uniform1iv(this.addr,r),Dt(n,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||Lh,r[o])}function hg(i){switch(i){case 5126:return X0;case 35664:return q0;case 35665:return Y0;case 35666:return $0;case 35674:return J0;case 35675:return Z0;case 35676:return K0;case 5124:case 35670:return j0;case 35667:case 35671:return Q0;case 35668:case 35672:return eg;case 35669:case 35673:return tg;case 5125:return ng;case 36294:return ig;case 36295:return sg;case 36296:return rg;case 35678:case 36198:case 36298:case 36306:case 35682:return og;case 35679:case 36299:case 36307:return ag;case 35680:case 36300:case 36308:case 36293:return lg;case 36289:case 36303:case 36311:case 36292:return cg}}class ug{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=W0(t.type)}}class fg{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=hg(t.type)}}class dg{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const s=this.seq;for(let r=0,o=s.length;r!==o;++r){const a=s[r];a.setValue(e,t[a.id],n)}}}const No=/(\w+)(\])?(\[|\.)?/g;function Ec(i,e){i.seq.push(e),i.map[e.id]=e}function pg(i,e,t){const n=i.name,s=n.length;for(No.lastIndex=0;;){const r=No.exec(n),o=No.lastIndex;let a=r[1];const c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){Ec(t,l===void 0?new ug(a,i,e):new fg(a,i,e));break}else{let u=t.map[a];u===void 0&&(u=new dg(a),Ec(t,u)),t=u}}}class Dr{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){const r=e.getActiveUniform(t,s),o=e.getUniformLocation(t,r.name);pg(r,o,this)}}setValue(e,t,n,s){const r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){const s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,o=t.length;r!==o;++r){const a=t[r],c=n[a.id];c.needsUpdate!==!1&&a.setValue(e,c.value,s)}}static seqWithValue(e,t){const n=[];for(let s=0,r=e.length;s!==r;++s){const o=e[s];o.id in t&&n.push(o)}return n}}function bc(i,e,t){const n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}const mg=37297;let gg=0;function _g(i,e){const t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){const a=o+1;n.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return n.join(`
`)}const wc=new Qe;function xg(i){ut._getMatrix(wc,ut.workingColorSpace,i);const e=`mat3( ${wc.elements.map(t=>t.toFixed(4))} )`;switch(ut.getTransfer(i)){case Fr:return[e,"LinearTransferOETF"];case gt:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function Tc(i,e,t){const n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";const o=/ERROR: 0:(\d+)/.exec(r);if(o){const a=parseInt(o[1]);return t.toUpperCase()+`

`+r+`

`+_g(i.getShaderSource(e),a)}else return r}function vg(i,e){const t=xg(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function yg(i,e){let t;switch(e){case zu:t="Linear";break;case ku:t="Reinhard";break;case Hu:t="Cineon";break;case Jc:t="ACESFilmic";break;case Vu:t="AgX";break;case Wu:t="Neutral";break;case Gu:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const Ar=new D;function Mg(){ut.getLuminanceCoefficients(Ar);const i=Ar.x.toFixed(4),e=Ar.y.toFixed(4),t=Ar.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Sg(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Cs).join(`
`)}function Eg(i){const e=[];for(const t in i){const n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function bg(i,e){const t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const r=i.getActiveAttrib(e,s),o=r.name;let a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:i.getAttribLocation(e,o),locationSize:a}}return t}function Cs(i){return i!==""}function Ac(i,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Cc(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const wg=/^[ \t]*#include +<([\w\d./]+)>/gm;function Na(i){return i.replace(wg,Ag)}const Tg=new Map;function Ag(i,e){let t=tt[e];if(t===void 0){const n=Tg.get(e);if(n!==void 0)t=tt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return Na(t)}const Cg=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Rc(i){return i.replace(Cg,Rg)}function Rg(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Pc(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function Pg(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===qc?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===Yc?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===On&&(e="SHADOWMAP_TYPE_VSM"),e}function Lg(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case ss:case rs:e="ENVMAP_TYPE_CUBE";break;case Wr:e="ENVMAP_TYPE_CUBE_UV";break}return e}function Ig(i){let e="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case rs:e="ENVMAP_MODE_REFRACTION";break}return e}function Dg(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case $c:e="ENVMAP_BLENDING_MULTIPLY";break;case Ou:e="ENVMAP_BLENDING_MIX";break;case Bu:e="ENVMAP_BLENDING_ADD";break}return e}function Ug(i){const e=i.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function Ng(i,e,t,n){const s=i.getContext(),r=t.defines;let o=t.vertexShader,a=t.fragmentShader;const c=Pg(t),l=Lg(t),h=Ig(t),u=Dg(t),f=Ug(t),p=Sg(t),g=Eg(r),x=s.createProgram();let m,d,_=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Cs).join(`
`),m.length>0&&(m+=`
`),d=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Cs).join(`
`),d.length>0&&(d+=`
`)):(m=[Pc(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Cs).join(`
`),d=[Pc(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==ti?"#define TONE_MAPPING":"",t.toneMapping!==ti?tt.tonemapping_pars_fragment:"",t.toneMapping!==ti?yg("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",tt.colorspace_pars_fragment,vg("linearToOutputTexel",t.outputColorSpace),Mg(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Cs).join(`
`)),o=Na(o),o=Ac(o,t),o=Cc(o,t),a=Na(a),a=Ac(a,t),a=Cc(a,t),o=Rc(o),a=Rc(a),t.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,m=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,d=["#define varying in",t.glslVersion===bl?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===bl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+d);const E=_+m+o,v=_+d+a,C=bc(s,s.VERTEX_SHADER,E),P=bc(s,s.FRAGMENT_SHADER,v);s.attachShader(x,C),s.attachShader(x,P),t.index0AttributeName!==void 0?s.bindAttribLocation(x,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function A(b){if(i.debug.checkShaderErrors){const R=s.getProgramInfoLog(x)||"",I=s.getShaderInfoLog(C)||"",N=s.getShaderInfoLog(P)||"",F=R.trim(),B=I.trim(),q=N.trim();let k=!0,Q=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(k=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,x,C,P);else{const oe=Tc(s,C,"vertex"),me=Tc(s,P,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+b.name+`
Material Type: `+b.type+`

Program Info Log: `+F+`
`+oe+`
`+me)}else F!==""?console.warn("THREE.WebGLProgram: Program Info Log:",F):(B===""||q==="")&&(Q=!1);Q&&(b.diagnostics={runnable:k,programLog:F,vertexShader:{log:B,prefix:m},fragmentShader:{log:q,prefix:d}})}s.deleteShader(C),s.deleteShader(P),L=new Dr(s,x),y=bg(s,x)}let L;this.getUniforms=function(){return L===void 0&&A(this),L};let y;this.getAttributes=function(){return y===void 0&&A(this),y};let M=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return M===!1&&(M=s.getProgramParameter(x,mg)),M},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=gg++,this.cacheKey=e,this.usedTimes=1,this.program=x,this.vertexShader=C,this.fragmentShader=P,this}let Fg=0;class Og{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(e);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new Bg(e),t.set(e,n)),n}}class Bg{constructor(e){this.id=Fg++,this.code=e,this.usedTimes=0}}function zg(i,e,t,n,s,r,o){const a=new lh,c=new Og,l=new Set,h=[],u=s.logarithmicDepthBuffer,f=s.vertexTextures;let p=s.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(y){return l.add(y),y===0?"uv":`uv${y}`}function m(y,M,b,R,I){const N=R.fog,F=I.geometry,B=y.isMeshStandardMaterial?R.environment:null,q=(y.isMeshStandardMaterial?t:e).get(y.envMap||B),k=q&&q.mapping===Wr?q.image.height:null,Q=g[y.type];y.precision!==null&&(p=s.getMaxPrecision(y.precision),p!==y.precision&&console.warn("THREE.WebGLProgram.getParameters:",y.precision,"not supported, using",p,"instead."));const oe=F.morphAttributes.position||F.morphAttributes.normal||F.morphAttributes.color,me=oe!==void 0?oe.length:0;let Fe=0;F.morphAttributes.position!==void 0&&(Fe=1),F.morphAttributes.normal!==void 0&&(Fe=2),F.morphAttributes.color!==void 0&&(Fe=3);let Ye,je,$e,K;if(Q){const pt=Sn[Q];Ye=pt.vertexShader,je=pt.fragmentShader}else Ye=y.vertexShader,je=y.fragmentShader,c.update(y),$e=c.getVertexShaderID(y),K=c.getFragmentShaderID(y);const ae=i.getRenderTarget(),Ee=i.state.buffers.depth.getReversed(),Ue=I.isInstancedMesh===!0,be=I.isBatchedMesh===!0,et=!!y.map,ct=!!y.matcap,U=!!q,re=!!y.aoMap,se=!!y.lightMap,ee=!!y.bumpMap,j=!!y.normalMap,Z=!!y.displacementMap,X=!!y.emissiveMap,W=!!y.metalnessMap,ge=!!y.roughnessMap,ve=y.anisotropy>0,T=y.clearcoat>0,S=y.dispersion>0,z=y.iridescence>0,V=y.sheen>0,te=y.transmission>0,Y=ve&&!!y.anisotropyMap,we=T&&!!y.clearcoatMap,de=T&&!!y.clearcoatNormalMap,Te=T&&!!y.clearcoatRoughnessMap,Ae=z&&!!y.iridescenceMap,he=z&&!!y.iridescenceThicknessMap,_e=V&&!!y.sheenColorMap,Oe=V&&!!y.sheenRoughnessMap,Pe=!!y.specularMap,xe=!!y.specularColorMap,qe=!!y.specularIntensityMap,O=te&&!!y.transmissionMap,ie=te&&!!y.thicknessMap,ue=!!y.gradientMap,Me=!!y.alphaMap,le=y.alphaTest>0,ne=!!y.alphaHash,De=!!y.extensions;let Je=ti;y.toneMapped&&(ae===null||ae.isXRRenderTarget===!0)&&(Je=i.toneMapping);const yt={shaderID:Q,shaderType:y.type,shaderName:y.name,vertexShader:Ye,fragmentShader:je,defines:y.defines,customVertexShaderID:$e,customFragmentShaderID:K,isRawShaderMaterial:y.isRawShaderMaterial===!0,glslVersion:y.glslVersion,precision:p,batching:be,batchingColor:be&&I._colorsTexture!==null,instancing:Ue,instancingColor:Ue&&I.instanceColor!==null,instancingMorph:Ue&&I.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:ae===null?i.outputColorSpace:ae.isXRRenderTarget===!0?ae.texture.colorSpace:os,alphaToCoverage:!!y.alphaToCoverage,map:et,matcap:ct,envMap:U,envMapMode:U&&q.mapping,envMapCubeUVHeight:k,aoMap:re,lightMap:se,bumpMap:ee,normalMap:j,displacementMap:f&&Z,emissiveMap:X,normalMapObjectSpace:j&&y.normalMapType===$u,normalMapTangentSpace:j&&y.normalMapType===sh,metalnessMap:W,roughnessMap:ge,anisotropy:ve,anisotropyMap:Y,clearcoat:T,clearcoatMap:we,clearcoatNormalMap:de,clearcoatRoughnessMap:Te,dispersion:S,iridescence:z,iridescenceMap:Ae,iridescenceThicknessMap:he,sheen:V,sheenColorMap:_e,sheenRoughnessMap:Oe,specularMap:Pe,specularColorMap:xe,specularIntensityMap:qe,transmission:te,transmissionMap:O,thicknessMap:ie,gradientMap:ue,opaque:y.transparent===!1&&y.blending===es&&y.alphaToCoverage===!1,alphaMap:Me,alphaTest:le,alphaHash:ne,combine:y.combine,mapUv:et&&x(y.map.channel),aoMapUv:re&&x(y.aoMap.channel),lightMapUv:se&&x(y.lightMap.channel),bumpMapUv:ee&&x(y.bumpMap.channel),normalMapUv:j&&x(y.normalMap.channel),displacementMapUv:Z&&x(y.displacementMap.channel),emissiveMapUv:X&&x(y.emissiveMap.channel),metalnessMapUv:W&&x(y.metalnessMap.channel),roughnessMapUv:ge&&x(y.roughnessMap.channel),anisotropyMapUv:Y&&x(y.anisotropyMap.channel),clearcoatMapUv:we&&x(y.clearcoatMap.channel),clearcoatNormalMapUv:de&&x(y.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Te&&x(y.clearcoatRoughnessMap.channel),iridescenceMapUv:Ae&&x(y.iridescenceMap.channel),iridescenceThicknessMapUv:he&&x(y.iridescenceThicknessMap.channel),sheenColorMapUv:_e&&x(y.sheenColorMap.channel),sheenRoughnessMapUv:Oe&&x(y.sheenRoughnessMap.channel),specularMapUv:Pe&&x(y.specularMap.channel),specularColorMapUv:xe&&x(y.specularColorMap.channel),specularIntensityMapUv:qe&&x(y.specularIntensityMap.channel),transmissionMapUv:O&&x(y.transmissionMap.channel),thicknessMapUv:ie&&x(y.thicknessMap.channel),alphaMapUv:Me&&x(y.alphaMap.channel),vertexTangents:!!F.attributes.tangent&&(j||ve),vertexColors:y.vertexColors,vertexAlphas:y.vertexColors===!0&&!!F.attributes.color&&F.attributes.color.itemSize===4,pointsUvs:I.isPoints===!0&&!!F.attributes.uv&&(et||Me),fog:!!N,useFog:y.fog===!0,fogExp2:!!N&&N.isFogExp2,flatShading:y.flatShading===!0&&y.wireframe===!1,sizeAttenuation:y.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:Ee,skinning:I.isSkinnedMesh===!0,morphTargets:F.morphAttributes.position!==void 0,morphNormals:F.morphAttributes.normal!==void 0,morphColors:F.morphAttributes.color!==void 0,morphTargetsCount:me,morphTextureStride:Fe,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:y.dithering,shadowMapEnabled:i.shadowMap.enabled&&b.length>0,shadowMapType:i.shadowMap.type,toneMapping:Je,decodeVideoTexture:et&&y.map.isVideoTexture===!0&&ut.getTransfer(y.map.colorSpace)===gt,decodeVideoTextureEmissive:X&&y.emissiveMap.isVideoTexture===!0&&ut.getTransfer(y.emissiveMap.colorSpace)===gt,premultipliedAlpha:y.premultipliedAlpha,doubleSided:y.side===Pt,flipSided:y.side===qt,useDepthPacking:y.depthPacking>=0,depthPacking:y.depthPacking||0,index0AttributeName:y.index0AttributeName,extensionClipCullDistance:De&&y.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(De&&y.extensions.multiDraw===!0||be)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:y.customProgramCacheKey()};return yt.vertexUv1s=l.has(1),yt.vertexUv2s=l.has(2),yt.vertexUv3s=l.has(3),l.clear(),yt}function d(y){const M=[];if(y.shaderID?M.push(y.shaderID):(M.push(y.customVertexShaderID),M.push(y.customFragmentShaderID)),y.defines!==void 0)for(const b in y.defines)M.push(b),M.push(y.defines[b]);return y.isRawShaderMaterial===!1&&(_(M,y),E(M,y),M.push(i.outputColorSpace)),M.push(y.customProgramCacheKey),M.join()}function _(y,M){y.push(M.precision),y.push(M.outputColorSpace),y.push(M.envMapMode),y.push(M.envMapCubeUVHeight),y.push(M.mapUv),y.push(M.alphaMapUv),y.push(M.lightMapUv),y.push(M.aoMapUv),y.push(M.bumpMapUv),y.push(M.normalMapUv),y.push(M.displacementMapUv),y.push(M.emissiveMapUv),y.push(M.metalnessMapUv),y.push(M.roughnessMapUv),y.push(M.anisotropyMapUv),y.push(M.clearcoatMapUv),y.push(M.clearcoatNormalMapUv),y.push(M.clearcoatRoughnessMapUv),y.push(M.iridescenceMapUv),y.push(M.iridescenceThicknessMapUv),y.push(M.sheenColorMapUv),y.push(M.sheenRoughnessMapUv),y.push(M.specularMapUv),y.push(M.specularColorMapUv),y.push(M.specularIntensityMapUv),y.push(M.transmissionMapUv),y.push(M.thicknessMapUv),y.push(M.combine),y.push(M.fogExp2),y.push(M.sizeAttenuation),y.push(M.morphTargetsCount),y.push(M.morphAttributeCount),y.push(M.numDirLights),y.push(M.numPointLights),y.push(M.numSpotLights),y.push(M.numSpotLightMaps),y.push(M.numHemiLights),y.push(M.numRectAreaLights),y.push(M.numDirLightShadows),y.push(M.numPointLightShadows),y.push(M.numSpotLightShadows),y.push(M.numSpotLightShadowsWithMaps),y.push(M.numLightProbes),y.push(M.shadowMapType),y.push(M.toneMapping),y.push(M.numClippingPlanes),y.push(M.numClipIntersection),y.push(M.depthPacking)}function E(y,M){a.disableAll(),M.supportsVertexTextures&&a.enable(0),M.instancing&&a.enable(1),M.instancingColor&&a.enable(2),M.instancingMorph&&a.enable(3),M.matcap&&a.enable(4),M.envMap&&a.enable(5),M.normalMapObjectSpace&&a.enable(6),M.normalMapTangentSpace&&a.enable(7),M.clearcoat&&a.enable(8),M.iridescence&&a.enable(9),M.alphaTest&&a.enable(10),M.vertexColors&&a.enable(11),M.vertexAlphas&&a.enable(12),M.vertexUv1s&&a.enable(13),M.vertexUv2s&&a.enable(14),M.vertexUv3s&&a.enable(15),M.vertexTangents&&a.enable(16),M.anisotropy&&a.enable(17),M.alphaHash&&a.enable(18),M.batching&&a.enable(19),M.dispersion&&a.enable(20),M.batchingColor&&a.enable(21),M.gradientMap&&a.enable(22),y.push(a.mask),a.disableAll(),M.fog&&a.enable(0),M.useFog&&a.enable(1),M.flatShading&&a.enable(2),M.logarithmicDepthBuffer&&a.enable(3),M.reversedDepthBuffer&&a.enable(4),M.skinning&&a.enable(5),M.morphTargets&&a.enable(6),M.morphNormals&&a.enable(7),M.morphColors&&a.enable(8),M.premultipliedAlpha&&a.enable(9),M.shadowMapEnabled&&a.enable(10),M.doubleSided&&a.enable(11),M.flipSided&&a.enable(12),M.useDepthPacking&&a.enable(13),M.dithering&&a.enable(14),M.transmission&&a.enable(15),M.sheen&&a.enable(16),M.opaque&&a.enable(17),M.pointsUvs&&a.enable(18),M.decodeVideoTexture&&a.enable(19),M.decodeVideoTextureEmissive&&a.enable(20),M.alphaToCoverage&&a.enable(21),y.push(a.mask)}function v(y){const M=g[y.type];let b;if(M){const R=Sn[M];b=bf.clone(R.uniforms)}else b=y.uniforms;return b}function C(y,M){let b;for(let R=0,I=h.length;R<I;R++){const N=h[R];if(N.cacheKey===M){b=N,++b.usedTimes;break}}return b===void 0&&(b=new Ng(i,M,y,r),h.push(b)),b}function P(y){if(--y.usedTimes===0){const M=h.indexOf(y);h[M]=h[h.length-1],h.pop(),y.destroy()}}function A(y){c.remove(y)}function L(){c.dispose()}return{getParameters:m,getProgramCacheKey:d,getUniforms:v,acquireProgram:C,releaseProgram:P,releaseShaderCache:A,programs:h,dispose:L}}function kg(){let i=new WeakMap;function e(o){return i.has(o)}function t(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,c){i.get(o)[a]=c}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function Hg(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function Lc(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function Ic(){const i=[];let e=0;const t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function o(u,f,p,g,x,m){let d=i[e];return d===void 0?(d={id:u.id,object:u,geometry:f,material:p,groupOrder:g,renderOrder:u.renderOrder,z:x,group:m},i[e]=d):(d.id=u.id,d.object=u,d.geometry=f,d.material=p,d.groupOrder=g,d.renderOrder=u.renderOrder,d.z=x,d.group=m),e++,d}function a(u,f,p,g,x,m){const d=o(u,f,p,g,x,m);p.transmission>0?n.push(d):p.transparent===!0?s.push(d):t.push(d)}function c(u,f,p,g,x,m){const d=o(u,f,p,g,x,m);p.transmission>0?n.unshift(d):p.transparent===!0?s.unshift(d):t.unshift(d)}function l(u,f){t.length>1&&t.sort(u||Hg),n.length>1&&n.sort(f||Lc),s.length>1&&s.sort(f||Lc)}function h(){for(let u=e,f=i.length;u<f;u++){const p=i[u];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:a,unshift:c,finish:h,sort:l}}function Gg(){let i=new WeakMap;function e(n,s){const r=i.get(n);let o;return r===void 0?(o=new Ic,i.set(n,[o])):s>=r.length?(o=new Ic,r.push(o)):o=r[s],o}function t(){i=new WeakMap}return{get:e,dispose:t}}function Vg(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new D,color:new Ne};break;case"SpotLight":t={position:new D,direction:new D,color:new Ne,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new D,color:new Ne,distance:0,decay:0};break;case"HemisphereLight":t={direction:new D,skyColor:new Ne,groundColor:new Ne};break;case"RectAreaLight":t={color:new Ne,position:new D,halfWidth:new D,halfHeight:new D};break}return i[e.id]=t,t}}}function Wg(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new fe};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new fe};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new fe,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}let Xg=0;function qg(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function Yg(i){const e=new Vg,t=Wg(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new D);const s=new D,r=new lt,o=new lt;function a(l){let h=0,u=0,f=0;for(let y=0;y<9;y++)n.probe[y].set(0,0,0);let p=0,g=0,x=0,m=0,d=0,_=0,E=0,v=0,C=0,P=0,A=0;l.sort(qg);for(let y=0,M=l.length;y<M;y++){const b=l[y],R=b.color,I=b.intensity,N=b.distance,F=b.shadow&&b.shadow.map?b.shadow.map.texture:null;if(b.isAmbientLight)h+=R.r*I,u+=R.g*I,f+=R.b*I;else if(b.isLightProbe){for(let B=0;B<9;B++)n.probe[B].addScaledVector(b.sh.coefficients[B],I);A++}else if(b.isDirectionalLight){const B=e.get(b);if(B.color.copy(b.color).multiplyScalar(b.intensity),b.castShadow){const q=b.shadow,k=t.get(b);k.shadowIntensity=q.intensity,k.shadowBias=q.bias,k.shadowNormalBias=q.normalBias,k.shadowRadius=q.radius,k.shadowMapSize=q.mapSize,n.directionalShadow[p]=k,n.directionalShadowMap[p]=F,n.directionalShadowMatrix[p]=b.shadow.matrix,_++}n.directional[p]=B,p++}else if(b.isSpotLight){const B=e.get(b);B.position.setFromMatrixPosition(b.matrixWorld),B.color.copy(R).multiplyScalar(I),B.distance=N,B.coneCos=Math.cos(b.angle),B.penumbraCos=Math.cos(b.angle*(1-b.penumbra)),B.decay=b.decay,n.spot[x]=B;const q=b.shadow;if(b.map&&(n.spotLightMap[C]=b.map,C++,q.updateMatrices(b),b.castShadow&&P++),n.spotLightMatrix[x]=q.matrix,b.castShadow){const k=t.get(b);k.shadowIntensity=q.intensity,k.shadowBias=q.bias,k.shadowNormalBias=q.normalBias,k.shadowRadius=q.radius,k.shadowMapSize=q.mapSize,n.spotShadow[x]=k,n.spotShadowMap[x]=F,v++}x++}else if(b.isRectAreaLight){const B=e.get(b);B.color.copy(R).multiplyScalar(I),B.halfWidth.set(b.width*.5,0,0),B.halfHeight.set(0,b.height*.5,0),n.rectArea[m]=B,m++}else if(b.isPointLight){const B=e.get(b);if(B.color.copy(b.color).multiplyScalar(b.intensity),B.distance=b.distance,B.decay=b.decay,b.castShadow){const q=b.shadow,k=t.get(b);k.shadowIntensity=q.intensity,k.shadowBias=q.bias,k.shadowNormalBias=q.normalBias,k.shadowRadius=q.radius,k.shadowMapSize=q.mapSize,k.shadowCameraNear=q.camera.near,k.shadowCameraFar=q.camera.far,n.pointShadow[g]=k,n.pointShadowMap[g]=F,n.pointShadowMatrix[g]=b.shadow.matrix,E++}n.point[g]=B,g++}else if(b.isHemisphereLight){const B=e.get(b);B.skyColor.copy(b.color).multiplyScalar(I),B.groundColor.copy(b.groundColor).multiplyScalar(I),n.hemi[d]=B,d++}}m>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=ye.LTC_FLOAT_1,n.rectAreaLTC2=ye.LTC_FLOAT_2):(n.rectAreaLTC1=ye.LTC_HALF_1,n.rectAreaLTC2=ye.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=f;const L=n.hash;(L.directionalLength!==p||L.pointLength!==g||L.spotLength!==x||L.rectAreaLength!==m||L.hemiLength!==d||L.numDirectionalShadows!==_||L.numPointShadows!==E||L.numSpotShadows!==v||L.numSpotMaps!==C||L.numLightProbes!==A)&&(n.directional.length=p,n.spot.length=x,n.rectArea.length=m,n.point.length=g,n.hemi.length=d,n.directionalShadow.length=_,n.directionalShadowMap.length=_,n.pointShadow.length=E,n.pointShadowMap.length=E,n.spotShadow.length=v,n.spotShadowMap.length=v,n.directionalShadowMatrix.length=_,n.pointShadowMatrix.length=E,n.spotLightMatrix.length=v+C-P,n.spotLightMap.length=C,n.numSpotLightShadowsWithMaps=P,n.numLightProbes=A,L.directionalLength=p,L.pointLength=g,L.spotLength=x,L.rectAreaLength=m,L.hemiLength=d,L.numDirectionalShadows=_,L.numPointShadows=E,L.numSpotShadows=v,L.numSpotMaps=C,L.numLightProbes=A,n.version=Xg++)}function c(l,h){let u=0,f=0,p=0,g=0,x=0;const m=h.matrixWorldInverse;for(let d=0,_=l.length;d<_;d++){const E=l[d];if(E.isDirectionalLight){const v=n.directional[u];v.direction.setFromMatrixPosition(E.matrixWorld),s.setFromMatrixPosition(E.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(m),u++}else if(E.isSpotLight){const v=n.spot[p];v.position.setFromMatrixPosition(E.matrixWorld),v.position.applyMatrix4(m),v.direction.setFromMatrixPosition(E.matrixWorld),s.setFromMatrixPosition(E.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(m),p++}else if(E.isRectAreaLight){const v=n.rectArea[g];v.position.setFromMatrixPosition(E.matrixWorld),v.position.applyMatrix4(m),o.identity(),r.copy(E.matrixWorld),r.premultiply(m),o.extractRotation(r),v.halfWidth.set(E.width*.5,0,0),v.halfHeight.set(0,E.height*.5,0),v.halfWidth.applyMatrix4(o),v.halfHeight.applyMatrix4(o),g++}else if(E.isPointLight){const v=n.point[f];v.position.setFromMatrixPosition(E.matrixWorld),v.position.applyMatrix4(m),f++}else if(E.isHemisphereLight){const v=n.hemi[x];v.direction.setFromMatrixPosition(E.matrixWorld),v.direction.transformDirection(m),x++}}}return{setup:a,setupView:c,state:n}}function Dc(i){const e=new Yg(i),t=[],n=[];function s(h){l.camera=h,t.length=0,n.length=0}function r(h){t.push(h)}function o(h){n.push(h)}function a(){e.setup(t)}function c(h){e.setupView(t,h)}const l={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:l,setupLights:a,setupLightsView:c,pushLight:r,pushShadow:o}}function $g(i){let e=new WeakMap;function t(s,r=0){const o=e.get(s);let a;return o===void 0?(a=new Dc(i),e.set(s,[a])):r>=o.length?(a=new Dc(i),o.push(a)):a=o[r],a}function n(){e=new WeakMap}return{get:t,dispose:n}}const Jg=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Zg=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function Kg(i,e,t){let n=new Ka;const s=new fe,r=new fe,o=new xt,a=new yd({depthPacking:Yu}),c=new Md,l={},h=t.maxTextureSize,u={[ii]:qt,[qt]:ii,[Pt]:Pt},f=new si({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new fe},radius:{value:4}},vertexShader:Jg,fragmentShader:Zg}),p=f.clone();p.defines.HORIZONTAL_PASS=1;const g=new At;g.setAttribute("position",new Yt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const x=new Re(g,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=qc;let d=this.type;this.render=function(P,A,L){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||P.length===0)return;const y=i.getRenderTarget(),M=i.getActiveCubeFace(),b=i.getActiveMipmapLevel(),R=i.state;R.setBlending(ei),R.buffers.depth.getReversed()===!0?R.buffers.color.setClear(0,0,0,0):R.buffers.color.setClear(1,1,1,1),R.buffers.depth.setTest(!0),R.setScissorTest(!1);const I=d!==On&&this.type===On,N=d===On&&this.type!==On;for(let F=0,B=P.length;F<B;F++){const q=P[F],k=q.shadow;if(k===void 0){console.warn("THREE.WebGLShadowMap:",q,"has no shadow.");continue}if(k.autoUpdate===!1&&k.needsUpdate===!1)continue;s.copy(k.mapSize);const Q=k.getFrameExtents();if(s.multiply(Q),r.copy(k.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/Q.x),s.x=r.x*Q.x,k.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/Q.y),s.y=r.y*Q.y,k.mapSize.y=r.y)),k.map===null||I===!0||N===!0){const me=this.type!==On?{minFilter:on,magFilter:on}:{};k.map!==null&&k.map.dispose(),k.map=new Ai(s.x,s.y,me),k.map.texture.name=q.name+".shadowMap",k.camera.updateProjectionMatrix()}i.setRenderTarget(k.map),i.clear();const oe=k.getViewportCount();for(let me=0;me<oe;me++){const Fe=k.getViewport(me);o.set(r.x*Fe.x,r.y*Fe.y,r.x*Fe.z,r.y*Fe.w),R.viewport(o),k.updateMatrices(q,me),n=k.getFrustum(),v(A,L,k.camera,q,this.type)}k.isPointLightShadow!==!0&&this.type===On&&_(k,L),k.needsUpdate=!1}d=this.type,m.needsUpdate=!1,i.setRenderTarget(y,M,b)};function _(P,A){const L=e.update(x);f.defines.VSM_SAMPLES!==P.blurSamples&&(f.defines.VSM_SAMPLES=P.blurSamples,p.defines.VSM_SAMPLES=P.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),P.mapPass===null&&(P.mapPass=new Ai(s.x,s.y)),f.uniforms.shadow_pass.value=P.map.texture,f.uniforms.resolution.value=P.mapSize,f.uniforms.radius.value=P.radius,i.setRenderTarget(P.mapPass),i.clear(),i.renderBufferDirect(A,null,L,f,x,null),p.uniforms.shadow_pass.value=P.mapPass.texture,p.uniforms.resolution.value=P.mapSize,p.uniforms.radius.value=P.radius,i.setRenderTarget(P.map),i.clear(),i.renderBufferDirect(A,null,L,p,x,null)}function E(P,A,L,y){let M=null;const b=L.isPointLight===!0?P.customDistanceMaterial:P.customDepthMaterial;if(b!==void 0)M=b;else if(M=L.isPointLight===!0?c:a,i.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0||A.alphaToCoverage===!0){const R=M.uuid,I=A.uuid;let N=l[R];N===void 0&&(N={},l[R]=N);let F=N[I];F===void 0&&(F=M.clone(),N[I]=F,A.addEventListener("dispose",C)),M=F}if(M.visible=A.visible,M.wireframe=A.wireframe,y===On?M.side=A.shadowSide!==null?A.shadowSide:A.side:M.side=A.shadowSide!==null?A.shadowSide:u[A.side],M.alphaMap=A.alphaMap,M.alphaTest=A.alphaToCoverage===!0?.5:A.alphaTest,M.map=A.map,M.clipShadows=A.clipShadows,M.clippingPlanes=A.clippingPlanes,M.clipIntersection=A.clipIntersection,M.displacementMap=A.displacementMap,M.displacementScale=A.displacementScale,M.displacementBias=A.displacementBias,M.wireframeLinewidth=A.wireframeLinewidth,M.linewidth=A.linewidth,L.isPointLight===!0&&M.isMeshDistanceMaterial===!0){const R=i.properties.get(M);R.light=L}return M}function v(P,A,L,y,M){if(P.visible===!1)return;if(P.layers.test(A.layers)&&(P.isMesh||P.isLine||P.isPoints)&&(P.castShadow||P.receiveShadow&&M===On)&&(!P.frustumCulled||n.intersectsObject(P))){P.modelViewMatrix.multiplyMatrices(L.matrixWorldInverse,P.matrixWorld);const I=e.update(P),N=P.material;if(Array.isArray(N)){const F=I.groups;for(let B=0,q=F.length;B<q;B++){const k=F[B],Q=N[k.materialIndex];if(Q&&Q.visible){const oe=E(P,Q,y,M);P.onBeforeShadow(i,P,A,L,I,oe,k),i.renderBufferDirect(L,null,I,oe,P,k),P.onAfterShadow(i,P,A,L,I,oe,k)}}}else if(N.visible){const F=E(P,N,y,M);P.onBeforeShadow(i,P,A,L,I,F,null),i.renderBufferDirect(L,null,I,F,P,null),P.onAfterShadow(i,P,A,L,I,F,null)}}const R=P.children;for(let I=0,N=R.length;I<N;I++)v(R[I],A,L,y,M)}function C(P){P.target.removeEventListener("dispose",C);for(const L in l){const y=l[L],M=P.target.uuid;M in y&&(y[M].dispose(),delete y[M])}}}const jg={[Xo]:qo,[Yo]:Zo,[$o]:Ko,[is]:Jo,[qo]:Xo,[Zo]:Yo,[Ko]:$o,[Jo]:is};function Qg(i,e){function t(){let O=!1;const ie=new xt;let ue=null;const Me=new xt(0,0,0,0);return{setMask:function(le){ue!==le&&!O&&(i.colorMask(le,le,le,le),ue=le)},setLocked:function(le){O=le},setClear:function(le,ne,De,Je,yt){yt===!0&&(le*=Je,ne*=Je,De*=Je),ie.set(le,ne,De,Je),Me.equals(ie)===!1&&(i.clearColor(le,ne,De,Je),Me.copy(ie))},reset:function(){O=!1,ue=null,Me.set(-1,0,0,0)}}}function n(){let O=!1,ie=!1,ue=null,Me=null,le=null;return{setReversed:function(ne){if(ie!==ne){const De=e.get("EXT_clip_control");ne?De.clipControlEXT(De.LOWER_LEFT_EXT,De.ZERO_TO_ONE_EXT):De.clipControlEXT(De.LOWER_LEFT_EXT,De.NEGATIVE_ONE_TO_ONE_EXT),ie=ne;const Je=le;le=null,this.setClear(Je)}},getReversed:function(){return ie},setTest:function(ne){ne?ae(i.DEPTH_TEST):Ee(i.DEPTH_TEST)},setMask:function(ne){ue!==ne&&!O&&(i.depthMask(ne),ue=ne)},setFunc:function(ne){if(ie&&(ne=jg[ne]),Me!==ne){switch(ne){case Xo:i.depthFunc(i.NEVER);break;case qo:i.depthFunc(i.ALWAYS);break;case Yo:i.depthFunc(i.LESS);break;case is:i.depthFunc(i.LEQUAL);break;case $o:i.depthFunc(i.EQUAL);break;case Jo:i.depthFunc(i.GEQUAL);break;case Zo:i.depthFunc(i.GREATER);break;case Ko:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}Me=ne}},setLocked:function(ne){O=ne},setClear:function(ne){le!==ne&&(ie&&(ne=1-ne),i.clearDepth(ne),le=ne)},reset:function(){O=!1,ue=null,Me=null,le=null,ie=!1}}}function s(){let O=!1,ie=null,ue=null,Me=null,le=null,ne=null,De=null,Je=null,yt=null;return{setTest:function(pt){O||(pt?ae(i.STENCIL_TEST):Ee(i.STENCIL_TEST))},setMask:function(pt){ie!==pt&&!O&&(i.stencilMask(pt),ie=pt)},setFunc:function(pt,Ln,Mn){(ue!==pt||Me!==Ln||le!==Mn)&&(i.stencilFunc(pt,Ln,Mn),ue=pt,Me=Ln,le=Mn)},setOp:function(pt,Ln,Mn){(ne!==pt||De!==Ln||Je!==Mn)&&(i.stencilOp(pt,Ln,Mn),ne=pt,De=Ln,Je=Mn)},setLocked:function(pt){O=pt},setClear:function(pt){yt!==pt&&(i.clearStencil(pt),yt=pt)},reset:function(){O=!1,ie=null,ue=null,Me=null,le=null,ne=null,De=null,Je=null,yt=null}}}const r=new t,o=new n,a=new s,c=new WeakMap,l=new WeakMap;let h={},u={},f=new WeakMap,p=[],g=null,x=!1,m=null,d=null,_=null,E=null,v=null,C=null,P=null,A=new Ne(0,0,0),L=0,y=!1,M=null,b=null,R=null,I=null,N=null;const F=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let B=!1,q=0;const k=i.getParameter(i.VERSION);k.indexOf("WebGL")!==-1?(q=parseFloat(/^WebGL (\d)/.exec(k)[1]),B=q>=1):k.indexOf("OpenGL ES")!==-1&&(q=parseFloat(/^OpenGL ES (\d)/.exec(k)[1]),B=q>=2);let Q=null,oe={};const me=i.getParameter(i.SCISSOR_BOX),Fe=i.getParameter(i.VIEWPORT),Ye=new xt().fromArray(me),je=new xt().fromArray(Fe);function $e(O,ie,ue,Me){const le=new Uint8Array(4),ne=i.createTexture();i.bindTexture(O,ne),i.texParameteri(O,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(O,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let De=0;De<ue;De++)O===i.TEXTURE_3D||O===i.TEXTURE_2D_ARRAY?i.texImage3D(ie,0,i.RGBA,1,1,Me,0,i.RGBA,i.UNSIGNED_BYTE,le):i.texImage2D(ie+De,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,le);return ne}const K={};K[i.TEXTURE_2D]=$e(i.TEXTURE_2D,i.TEXTURE_2D,1),K[i.TEXTURE_CUBE_MAP]=$e(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),K[i.TEXTURE_2D_ARRAY]=$e(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),K[i.TEXTURE_3D]=$e(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),ae(i.DEPTH_TEST),o.setFunc(is),ee(!1),j(yl),ae(i.CULL_FACE),re(ei);function ae(O){h[O]!==!0&&(i.enable(O),h[O]=!0)}function Ee(O){h[O]!==!1&&(i.disable(O),h[O]=!1)}function Ue(O,ie){return u[O]!==ie?(i.bindFramebuffer(O,ie),u[O]=ie,O===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=ie),O===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=ie),!0):!1}function be(O,ie){let ue=p,Me=!1;if(O){ue=f.get(ie),ue===void 0&&(ue=[],f.set(ie,ue));const le=O.textures;if(ue.length!==le.length||ue[0]!==i.COLOR_ATTACHMENT0){for(let ne=0,De=le.length;ne<De;ne++)ue[ne]=i.COLOR_ATTACHMENT0+ne;ue.length=le.length,Me=!0}}else ue[0]!==i.BACK&&(ue[0]=i.BACK,Me=!0);Me&&i.drawBuffers(ue)}function et(O){return g!==O?(i.useProgram(O),g=O,!0):!1}const ct={[_i]:i.FUNC_ADD,[yu]:i.FUNC_SUBTRACT,[Mu]:i.FUNC_REVERSE_SUBTRACT};ct[Su]=i.MIN,ct[Eu]=i.MAX;const U={[bu]:i.ZERO,[wu]:i.ONE,[Tu]:i.SRC_COLOR,[Vo]:i.SRC_ALPHA,[Iu]:i.SRC_ALPHA_SATURATE,[Pu]:i.DST_COLOR,[Cu]:i.DST_ALPHA,[Au]:i.ONE_MINUS_SRC_COLOR,[Wo]:i.ONE_MINUS_SRC_ALPHA,[Lu]:i.ONE_MINUS_DST_COLOR,[Ru]:i.ONE_MINUS_DST_ALPHA,[Du]:i.CONSTANT_COLOR,[Uu]:i.ONE_MINUS_CONSTANT_COLOR,[Nu]:i.CONSTANT_ALPHA,[Fu]:i.ONE_MINUS_CONSTANT_ALPHA};function re(O,ie,ue,Me,le,ne,De,Je,yt,pt){if(O===ei){x===!0&&(Ee(i.BLEND),x=!1);return}if(x===!1&&(ae(i.BLEND),x=!0),O!==vu){if(O!==m||pt!==y){if((d!==_i||v!==_i)&&(i.blendEquation(i.FUNC_ADD),d=_i,v=_i),pt)switch(O){case es:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case xn:i.blendFunc(i.ONE,i.ONE);break;case Ml:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Sl:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",O);break}else switch(O){case es:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case xn:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Ml:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Sl:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",O);break}_=null,E=null,C=null,P=null,A.set(0,0,0),L=0,m=O,y=pt}return}le=le||ie,ne=ne||ue,De=De||Me,(ie!==d||le!==v)&&(i.blendEquationSeparate(ct[ie],ct[le]),d=ie,v=le),(ue!==_||Me!==E||ne!==C||De!==P)&&(i.blendFuncSeparate(U[ue],U[Me],U[ne],U[De]),_=ue,E=Me,C=ne,P=De),(Je.equals(A)===!1||yt!==L)&&(i.blendColor(Je.r,Je.g,Je.b,yt),A.copy(Je),L=yt),m=O,y=!1}function se(O,ie){O.side===Pt?Ee(i.CULL_FACE):ae(i.CULL_FACE);let ue=O.side===qt;ie&&(ue=!ue),ee(ue),O.blending===es&&O.transparent===!1?re(ei):re(O.blending,O.blendEquation,O.blendSrc,O.blendDst,O.blendEquationAlpha,O.blendSrcAlpha,O.blendDstAlpha,O.blendColor,O.blendAlpha,O.premultipliedAlpha),o.setFunc(O.depthFunc),o.setTest(O.depthTest),o.setMask(O.depthWrite),r.setMask(O.colorWrite);const Me=O.stencilWrite;a.setTest(Me),Me&&(a.setMask(O.stencilWriteMask),a.setFunc(O.stencilFunc,O.stencilRef,O.stencilFuncMask),a.setOp(O.stencilFail,O.stencilZFail,O.stencilZPass)),X(O.polygonOffset,O.polygonOffsetFactor,O.polygonOffsetUnits),O.alphaToCoverage===!0?ae(i.SAMPLE_ALPHA_TO_COVERAGE):Ee(i.SAMPLE_ALPHA_TO_COVERAGE)}function ee(O){M!==O&&(O?i.frontFace(i.CW):i.frontFace(i.CCW),M=O)}function j(O){O!==_u?(ae(i.CULL_FACE),O!==b&&(O===yl?i.cullFace(i.BACK):O===xu?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Ee(i.CULL_FACE),b=O}function Z(O){O!==R&&(B&&i.lineWidth(O),R=O)}function X(O,ie,ue){O?(ae(i.POLYGON_OFFSET_FILL),(I!==ie||N!==ue)&&(i.polygonOffset(ie,ue),I=ie,N=ue)):Ee(i.POLYGON_OFFSET_FILL)}function W(O){O?ae(i.SCISSOR_TEST):Ee(i.SCISSOR_TEST)}function ge(O){O===void 0&&(O=i.TEXTURE0+F-1),Q!==O&&(i.activeTexture(O),Q=O)}function ve(O,ie,ue){ue===void 0&&(Q===null?ue=i.TEXTURE0+F-1:ue=Q);let Me=oe[ue];Me===void 0&&(Me={type:void 0,texture:void 0},oe[ue]=Me),(Me.type!==O||Me.texture!==ie)&&(Q!==ue&&(i.activeTexture(ue),Q=ue),i.bindTexture(O,ie||K[O]),Me.type=O,Me.texture=ie)}function T(){const O=oe[Q];O!==void 0&&O.type!==void 0&&(i.bindTexture(O.type,null),O.type=void 0,O.texture=void 0)}function S(){try{i.compressedTexImage2D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function z(){try{i.compressedTexImage3D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function V(){try{i.texSubImage2D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function te(){try{i.texSubImage3D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function Y(){try{i.compressedTexSubImage2D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function we(){try{i.compressedTexSubImage3D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function de(){try{i.texStorage2D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function Te(){try{i.texStorage3D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function Ae(){try{i.texImage2D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function he(){try{i.texImage3D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function _e(O){Ye.equals(O)===!1&&(i.scissor(O.x,O.y,O.z,O.w),Ye.copy(O))}function Oe(O){je.equals(O)===!1&&(i.viewport(O.x,O.y,O.z,O.w),je.copy(O))}function Pe(O,ie){let ue=l.get(ie);ue===void 0&&(ue=new WeakMap,l.set(ie,ue));let Me=ue.get(O);Me===void 0&&(Me=i.getUniformBlockIndex(ie,O.name),ue.set(O,Me))}function xe(O,ie){const Me=l.get(ie).get(O);c.get(ie)!==Me&&(i.uniformBlockBinding(ie,Me,O.__bindingPointIndex),c.set(ie,Me))}function qe(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},Q=null,oe={},u={},f=new WeakMap,p=[],g=null,x=!1,m=null,d=null,_=null,E=null,v=null,C=null,P=null,A=new Ne(0,0,0),L=0,y=!1,M=null,b=null,R=null,I=null,N=null,Ye.set(0,0,i.canvas.width,i.canvas.height),je.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:ae,disable:Ee,bindFramebuffer:Ue,drawBuffers:be,useProgram:et,setBlending:re,setMaterial:se,setFlipSided:ee,setCullFace:j,setLineWidth:Z,setPolygonOffset:X,setScissorTest:W,activeTexture:ge,bindTexture:ve,unbindTexture:T,compressedTexImage2D:S,compressedTexImage3D:z,texImage2D:Ae,texImage3D:he,updateUBOMapping:Pe,uniformBlockBinding:xe,texStorage2D:de,texStorage3D:Te,texSubImage2D:V,texSubImage3D:te,compressedTexSubImage2D:Y,compressedTexSubImage3D:we,scissor:_e,viewport:Oe,reset:qe}}function e1(i,e,t,n,s,r,o){const a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new fe,h=new WeakMap;let u;const f=new WeakMap;let p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(T,S){return p?new OffscreenCanvas(T,S):Br("canvas")}function x(T,S,z){let V=1;const te=ve(T);if((te.width>z||te.height>z)&&(V=z/Math.max(te.width,te.height)),V<1)if(typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&T instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&T instanceof ImageBitmap||typeof VideoFrame<"u"&&T instanceof VideoFrame){const Y=Math.floor(V*te.width),we=Math.floor(V*te.height);u===void 0&&(u=g(Y,we));const de=S?g(Y,we):u;return de.width=Y,de.height=we,de.getContext("2d").drawImage(T,0,0,Y,we),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+te.width+"x"+te.height+") to ("+Y+"x"+we+")."),de}else return"data"in T&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+te.width+"x"+te.height+")."),T;return T}function m(T){return T.generateMipmaps}function d(T){i.generateMipmap(T)}function _(T){return T.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:T.isWebGL3DRenderTarget?i.TEXTURE_3D:T.isWebGLArrayRenderTarget||T.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function E(T,S,z,V,te=!1){if(T!==null){if(i[T]!==void 0)return i[T];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+T+"'")}let Y=S;if(S===i.RED&&(z===i.FLOAT&&(Y=i.R32F),z===i.HALF_FLOAT&&(Y=i.R16F),z===i.UNSIGNED_BYTE&&(Y=i.R8)),S===i.RED_INTEGER&&(z===i.UNSIGNED_BYTE&&(Y=i.R8UI),z===i.UNSIGNED_SHORT&&(Y=i.R16UI),z===i.UNSIGNED_INT&&(Y=i.R32UI),z===i.BYTE&&(Y=i.R8I),z===i.SHORT&&(Y=i.R16I),z===i.INT&&(Y=i.R32I)),S===i.RG&&(z===i.FLOAT&&(Y=i.RG32F),z===i.HALF_FLOAT&&(Y=i.RG16F),z===i.UNSIGNED_BYTE&&(Y=i.RG8)),S===i.RG_INTEGER&&(z===i.UNSIGNED_BYTE&&(Y=i.RG8UI),z===i.UNSIGNED_SHORT&&(Y=i.RG16UI),z===i.UNSIGNED_INT&&(Y=i.RG32UI),z===i.BYTE&&(Y=i.RG8I),z===i.SHORT&&(Y=i.RG16I),z===i.INT&&(Y=i.RG32I)),S===i.RGB_INTEGER&&(z===i.UNSIGNED_BYTE&&(Y=i.RGB8UI),z===i.UNSIGNED_SHORT&&(Y=i.RGB16UI),z===i.UNSIGNED_INT&&(Y=i.RGB32UI),z===i.BYTE&&(Y=i.RGB8I),z===i.SHORT&&(Y=i.RGB16I),z===i.INT&&(Y=i.RGB32I)),S===i.RGBA_INTEGER&&(z===i.UNSIGNED_BYTE&&(Y=i.RGBA8UI),z===i.UNSIGNED_SHORT&&(Y=i.RGBA16UI),z===i.UNSIGNED_INT&&(Y=i.RGBA32UI),z===i.BYTE&&(Y=i.RGBA8I),z===i.SHORT&&(Y=i.RGBA16I),z===i.INT&&(Y=i.RGBA32I)),S===i.RGB&&(z===i.UNSIGNED_INT_5_9_9_9_REV&&(Y=i.RGB9_E5),z===i.UNSIGNED_INT_10F_11F_11F_REV&&(Y=i.R11F_G11F_B10F)),S===i.RGBA){const we=te?Fr:ut.getTransfer(V);z===i.FLOAT&&(Y=i.RGBA32F),z===i.HALF_FLOAT&&(Y=i.RGBA16F),z===i.UNSIGNED_BYTE&&(Y=we===gt?i.SRGB8_ALPHA8:i.RGBA8),z===i.UNSIGNED_SHORT_4_4_4_4&&(Y=i.RGBA4),z===i.UNSIGNED_SHORT_5_5_5_1&&(Y=i.RGB5_A1)}return(Y===i.R16F||Y===i.R32F||Y===i.RG16F||Y===i.RG32F||Y===i.RGBA16F||Y===i.RGBA32F)&&e.get("EXT_color_buffer_float"),Y}function v(T,S){let z;return T?S===null||S===Ti||S===Fs?z=i.DEPTH24_STENCIL8:S===An?z=i.DEPTH32F_STENCIL8:S===Ns&&(z=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===Ti||S===Fs?z=i.DEPTH_COMPONENT24:S===An?z=i.DEPTH_COMPONENT32F:S===Ns&&(z=i.DEPTH_COMPONENT16),z}function C(T,S){return m(T)===!0||T.isFramebufferTexture&&T.minFilter!==on&&T.minFilter!==Tn?Math.log2(Math.max(S.width,S.height))+1:T.mipmaps!==void 0&&T.mipmaps.length>0?T.mipmaps.length:T.isCompressedTexture&&Array.isArray(T.image)?S.mipmaps.length:1}function P(T){const S=T.target;S.removeEventListener("dispose",P),L(S),S.isVideoTexture&&h.delete(S)}function A(T){const S=T.target;S.removeEventListener("dispose",A),M(S)}function L(T){const S=n.get(T);if(S.__webglInit===void 0)return;const z=T.source,V=f.get(z);if(V){const te=V[S.__cacheKey];te.usedTimes--,te.usedTimes===0&&y(T),Object.keys(V).length===0&&f.delete(z)}n.remove(T)}function y(T){const S=n.get(T);i.deleteTexture(S.__webglTexture);const z=T.source,V=f.get(z);delete V[S.__cacheKey],o.memory.textures--}function M(T){const S=n.get(T);if(T.depthTexture&&(T.depthTexture.dispose(),n.remove(T.depthTexture)),T.isWebGLCubeRenderTarget)for(let V=0;V<6;V++){if(Array.isArray(S.__webglFramebuffer[V]))for(let te=0;te<S.__webglFramebuffer[V].length;te++)i.deleteFramebuffer(S.__webglFramebuffer[V][te]);else i.deleteFramebuffer(S.__webglFramebuffer[V]);S.__webglDepthbuffer&&i.deleteRenderbuffer(S.__webglDepthbuffer[V])}else{if(Array.isArray(S.__webglFramebuffer))for(let V=0;V<S.__webglFramebuffer.length;V++)i.deleteFramebuffer(S.__webglFramebuffer[V]);else i.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&i.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&i.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let V=0;V<S.__webglColorRenderbuffer.length;V++)S.__webglColorRenderbuffer[V]&&i.deleteRenderbuffer(S.__webglColorRenderbuffer[V]);S.__webglDepthRenderbuffer&&i.deleteRenderbuffer(S.__webglDepthRenderbuffer)}const z=T.textures;for(let V=0,te=z.length;V<te;V++){const Y=n.get(z[V]);Y.__webglTexture&&(i.deleteTexture(Y.__webglTexture),o.memory.textures--),n.remove(z[V])}n.remove(T)}let b=0;function R(){b=0}function I(){const T=b;return T>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+T+" texture units while this GPU supports only "+s.maxTextures),b+=1,T}function N(T){const S=[];return S.push(T.wrapS),S.push(T.wrapT),S.push(T.wrapR||0),S.push(T.magFilter),S.push(T.minFilter),S.push(T.anisotropy),S.push(T.internalFormat),S.push(T.format),S.push(T.type),S.push(T.generateMipmaps),S.push(T.premultiplyAlpha),S.push(T.flipY),S.push(T.unpackAlignment),S.push(T.colorSpace),S.join()}function F(T,S){const z=n.get(T);if(T.isVideoTexture&&W(T),T.isRenderTargetTexture===!1&&T.isExternalTexture!==!0&&T.version>0&&z.__version!==T.version){const V=T.image;if(V===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(V.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{K(z,T,S);return}}else T.isExternalTexture&&(z.__webglTexture=T.sourceTexture?T.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,z.__webglTexture,i.TEXTURE0+S)}function B(T,S){const z=n.get(T);if(T.isRenderTargetTexture===!1&&T.version>0&&z.__version!==T.version){K(z,T,S);return}t.bindTexture(i.TEXTURE_2D_ARRAY,z.__webglTexture,i.TEXTURE0+S)}function q(T,S){const z=n.get(T);if(T.isRenderTargetTexture===!1&&T.version>0&&z.__version!==T.version){K(z,T,S);return}t.bindTexture(i.TEXTURE_3D,z.__webglTexture,i.TEXTURE0+S)}function k(T,S){const z=n.get(T);if(T.version>0&&z.__version!==T.version){ae(z,T,S);return}t.bindTexture(i.TEXTURE_CUBE_MAP,z.__webglTexture,i.TEXTURE0+S)}const Q={[Us]:i.REPEAT,[yi]:i.CLAMP_TO_EDGE,[Qo]:i.MIRRORED_REPEAT},oe={[on]:i.NEAREST,[Xu]:i.NEAREST_MIPMAP_NEAREST,[Ys]:i.NEAREST_MIPMAP_LINEAR,[Tn]:i.LINEAR,[Kr]:i.LINEAR_MIPMAP_NEAREST,[Mi]:i.LINEAR_MIPMAP_LINEAR},me={[Ju]:i.NEVER,[tf]:i.ALWAYS,[Zu]:i.LESS,[rh]:i.LEQUAL,[Ku]:i.EQUAL,[ef]:i.GEQUAL,[ju]:i.GREATER,[Qu]:i.NOTEQUAL};function Fe(T,S){if(S.type===An&&e.has("OES_texture_float_linear")===!1&&(S.magFilter===Tn||S.magFilter===Kr||S.magFilter===Ys||S.magFilter===Mi||S.minFilter===Tn||S.minFilter===Kr||S.minFilter===Ys||S.minFilter===Mi)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(T,i.TEXTURE_WRAP_S,Q[S.wrapS]),i.texParameteri(T,i.TEXTURE_WRAP_T,Q[S.wrapT]),(T===i.TEXTURE_3D||T===i.TEXTURE_2D_ARRAY)&&i.texParameteri(T,i.TEXTURE_WRAP_R,Q[S.wrapR]),i.texParameteri(T,i.TEXTURE_MAG_FILTER,oe[S.magFilter]),i.texParameteri(T,i.TEXTURE_MIN_FILTER,oe[S.minFilter]),S.compareFunction&&(i.texParameteri(T,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(T,i.TEXTURE_COMPARE_FUNC,me[S.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===on||S.minFilter!==Ys&&S.minFilter!==Mi||S.type===An&&e.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||n.get(S).__currentAnisotropy){const z=e.get("EXT_texture_filter_anisotropic");i.texParameterf(T,z.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,s.getMaxAnisotropy())),n.get(S).__currentAnisotropy=S.anisotropy}}}function Ye(T,S){let z=!1;T.__webglInit===void 0&&(T.__webglInit=!0,S.addEventListener("dispose",P));const V=S.source;let te=f.get(V);te===void 0&&(te={},f.set(V,te));const Y=N(S);if(Y!==T.__cacheKey){te[Y]===void 0&&(te[Y]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,z=!0),te[Y].usedTimes++;const we=te[T.__cacheKey];we!==void 0&&(te[T.__cacheKey].usedTimes--,we.usedTimes===0&&y(S)),T.__cacheKey=Y,T.__webglTexture=te[Y].texture}return z}function je(T,S,z){return Math.floor(Math.floor(T/z)/S)}function $e(T,S,z,V){const Y=T.updateRanges;if(Y.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,S.width,S.height,z,V,S.data);else{Y.sort((he,_e)=>he.start-_e.start);let we=0;for(let he=1;he<Y.length;he++){const _e=Y[we],Oe=Y[he],Pe=_e.start+_e.count,xe=je(Oe.start,S.width,4),qe=je(_e.start,S.width,4);Oe.start<=Pe+1&&xe===qe&&je(Oe.start+Oe.count-1,S.width,4)===xe?_e.count=Math.max(_e.count,Oe.start+Oe.count-_e.start):(++we,Y[we]=Oe)}Y.length=we+1;const de=i.getParameter(i.UNPACK_ROW_LENGTH),Te=i.getParameter(i.UNPACK_SKIP_PIXELS),Ae=i.getParameter(i.UNPACK_SKIP_ROWS);i.pixelStorei(i.UNPACK_ROW_LENGTH,S.width);for(let he=0,_e=Y.length;he<_e;he++){const Oe=Y[he],Pe=Math.floor(Oe.start/4),xe=Math.ceil(Oe.count/4),qe=Pe%S.width,O=Math.floor(Pe/S.width),ie=xe,ue=1;i.pixelStorei(i.UNPACK_SKIP_PIXELS,qe),i.pixelStorei(i.UNPACK_SKIP_ROWS,O),t.texSubImage2D(i.TEXTURE_2D,0,qe,O,ie,ue,z,V,S.data)}T.clearUpdateRanges(),i.pixelStorei(i.UNPACK_ROW_LENGTH,de),i.pixelStorei(i.UNPACK_SKIP_PIXELS,Te),i.pixelStorei(i.UNPACK_SKIP_ROWS,Ae)}}function K(T,S,z){let V=i.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(V=i.TEXTURE_2D_ARRAY),S.isData3DTexture&&(V=i.TEXTURE_3D);const te=Ye(T,S),Y=S.source;t.bindTexture(V,T.__webglTexture,i.TEXTURE0+z);const we=n.get(Y);if(Y.version!==we.__version||te===!0){t.activeTexture(i.TEXTURE0+z);const de=ut.getPrimaries(ut.workingColorSpace),Te=S.colorSpace===vn?null:ut.getPrimaries(S.colorSpace),Ae=S.colorSpace===vn||de===Te?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,S.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,S.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ae);let he=x(S.image,!1,s.maxTextureSize);he=ge(S,he);const _e=r.convert(S.format,S.colorSpace),Oe=r.convert(S.type);let Pe=E(S.internalFormat,_e,Oe,S.colorSpace,S.isVideoTexture);Fe(V,S);let xe;const qe=S.mipmaps,O=S.isVideoTexture!==!0,ie=we.__version===void 0||te===!0,ue=Y.dataReady,Me=C(S,he);if(S.isDepthTexture)Pe=v(S.format===Bs,S.type),ie&&(O?t.texStorage2D(i.TEXTURE_2D,1,Pe,he.width,he.height):t.texImage2D(i.TEXTURE_2D,0,Pe,he.width,he.height,0,_e,Oe,null));else if(S.isDataTexture)if(qe.length>0){O&&ie&&t.texStorage2D(i.TEXTURE_2D,Me,Pe,qe[0].width,qe[0].height);for(let le=0,ne=qe.length;le<ne;le++)xe=qe[le],O?ue&&t.texSubImage2D(i.TEXTURE_2D,le,0,0,xe.width,xe.height,_e,Oe,xe.data):t.texImage2D(i.TEXTURE_2D,le,Pe,xe.width,xe.height,0,_e,Oe,xe.data);S.generateMipmaps=!1}else O?(ie&&t.texStorage2D(i.TEXTURE_2D,Me,Pe,he.width,he.height),ue&&$e(S,he,_e,Oe)):t.texImage2D(i.TEXTURE_2D,0,Pe,he.width,he.height,0,_e,Oe,he.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){O&&ie&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Me,Pe,qe[0].width,qe[0].height,he.depth);for(let le=0,ne=qe.length;le<ne;le++)if(xe=qe[le],S.format!==yn)if(_e!==null)if(O){if(ue)if(S.layerUpdates.size>0){const De=cc(xe.width,xe.height,S.format,S.type);for(const Je of S.layerUpdates){const yt=xe.data.subarray(Je*De/xe.data.BYTES_PER_ELEMENT,(Je+1)*De/xe.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,le,0,0,Je,xe.width,xe.height,1,_e,yt)}S.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,le,0,0,0,xe.width,xe.height,he.depth,_e,xe.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,le,Pe,xe.width,xe.height,he.depth,0,xe.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else O?ue&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,le,0,0,0,xe.width,xe.height,he.depth,_e,Oe,xe.data):t.texImage3D(i.TEXTURE_2D_ARRAY,le,Pe,xe.width,xe.height,he.depth,0,_e,Oe,xe.data)}else{O&&ie&&t.texStorage2D(i.TEXTURE_2D,Me,Pe,qe[0].width,qe[0].height);for(let le=0,ne=qe.length;le<ne;le++)xe=qe[le],S.format!==yn?_e!==null?O?ue&&t.compressedTexSubImage2D(i.TEXTURE_2D,le,0,0,xe.width,xe.height,_e,xe.data):t.compressedTexImage2D(i.TEXTURE_2D,le,Pe,xe.width,xe.height,0,xe.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):O?ue&&t.texSubImage2D(i.TEXTURE_2D,le,0,0,xe.width,xe.height,_e,Oe,xe.data):t.texImage2D(i.TEXTURE_2D,le,Pe,xe.width,xe.height,0,_e,Oe,xe.data)}else if(S.isDataArrayTexture)if(O){if(ie&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Me,Pe,he.width,he.height,he.depth),ue)if(S.layerUpdates.size>0){const le=cc(he.width,he.height,S.format,S.type);for(const ne of S.layerUpdates){const De=he.data.subarray(ne*le/he.data.BYTES_PER_ELEMENT,(ne+1)*le/he.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,ne,he.width,he.height,1,_e,Oe,De)}S.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,he.width,he.height,he.depth,_e,Oe,he.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,Pe,he.width,he.height,he.depth,0,_e,Oe,he.data);else if(S.isData3DTexture)O?(ie&&t.texStorage3D(i.TEXTURE_3D,Me,Pe,he.width,he.height,he.depth),ue&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,he.width,he.height,he.depth,_e,Oe,he.data)):t.texImage3D(i.TEXTURE_3D,0,Pe,he.width,he.height,he.depth,0,_e,Oe,he.data);else if(S.isFramebufferTexture){if(ie)if(O)t.texStorage2D(i.TEXTURE_2D,Me,Pe,he.width,he.height);else{let le=he.width,ne=he.height;for(let De=0;De<Me;De++)t.texImage2D(i.TEXTURE_2D,De,Pe,le,ne,0,_e,Oe,null),le>>=1,ne>>=1}}else if(qe.length>0){if(O&&ie){const le=ve(qe[0]);t.texStorage2D(i.TEXTURE_2D,Me,Pe,le.width,le.height)}for(let le=0,ne=qe.length;le<ne;le++)xe=qe[le],O?ue&&t.texSubImage2D(i.TEXTURE_2D,le,0,0,_e,Oe,xe):t.texImage2D(i.TEXTURE_2D,le,Pe,_e,Oe,xe);S.generateMipmaps=!1}else if(O){if(ie){const le=ve(he);t.texStorage2D(i.TEXTURE_2D,Me,Pe,le.width,le.height)}ue&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,_e,Oe,he)}else t.texImage2D(i.TEXTURE_2D,0,Pe,_e,Oe,he);m(S)&&d(V),we.__version=Y.version,S.onUpdate&&S.onUpdate(S)}T.__version=S.version}function ae(T,S,z){if(S.image.length!==6)return;const V=Ye(T,S),te=S.source;t.bindTexture(i.TEXTURE_CUBE_MAP,T.__webglTexture,i.TEXTURE0+z);const Y=n.get(te);if(te.version!==Y.__version||V===!0){t.activeTexture(i.TEXTURE0+z);const we=ut.getPrimaries(ut.workingColorSpace),de=S.colorSpace===vn?null:ut.getPrimaries(S.colorSpace),Te=S.colorSpace===vn||we===de?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,S.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,S.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Te);const Ae=S.isCompressedTexture||S.image[0].isCompressedTexture,he=S.image[0]&&S.image[0].isDataTexture,_e=[];for(let ne=0;ne<6;ne++)!Ae&&!he?_e[ne]=x(S.image[ne],!0,s.maxCubemapSize):_e[ne]=he?S.image[ne].image:S.image[ne],_e[ne]=ge(S,_e[ne]);const Oe=_e[0],Pe=r.convert(S.format,S.colorSpace),xe=r.convert(S.type),qe=E(S.internalFormat,Pe,xe,S.colorSpace),O=S.isVideoTexture!==!0,ie=Y.__version===void 0||V===!0,ue=te.dataReady;let Me=C(S,Oe);Fe(i.TEXTURE_CUBE_MAP,S);let le;if(Ae){O&&ie&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Me,qe,Oe.width,Oe.height);for(let ne=0;ne<6;ne++){le=_e[ne].mipmaps;for(let De=0;De<le.length;De++){const Je=le[De];S.format!==yn?Pe!==null?O?ue&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,De,0,0,Je.width,Je.height,Pe,Je.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,De,qe,Je.width,Je.height,0,Je.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):O?ue&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,De,0,0,Je.width,Je.height,Pe,xe,Je.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,De,qe,Je.width,Je.height,0,Pe,xe,Je.data)}}}else{if(le=S.mipmaps,O&&ie){le.length>0&&Me++;const ne=ve(_e[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Me,qe,ne.width,ne.height)}for(let ne=0;ne<6;ne++)if(he){O?ue&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,0,0,_e[ne].width,_e[ne].height,Pe,xe,_e[ne].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,qe,_e[ne].width,_e[ne].height,0,Pe,xe,_e[ne].data);for(let De=0;De<le.length;De++){const yt=le[De].image[ne].image;O?ue&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,De+1,0,0,yt.width,yt.height,Pe,xe,yt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,De+1,qe,yt.width,yt.height,0,Pe,xe,yt.data)}}else{O?ue&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,0,0,Pe,xe,_e[ne]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,qe,Pe,xe,_e[ne]);for(let De=0;De<le.length;De++){const Je=le[De];O?ue&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,De+1,0,0,Pe,xe,Je.image[ne]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,De+1,qe,Pe,xe,Je.image[ne])}}}m(S)&&d(i.TEXTURE_CUBE_MAP),Y.__version=te.version,S.onUpdate&&S.onUpdate(S)}T.__version=S.version}function Ee(T,S,z,V,te,Y){const we=r.convert(z.format,z.colorSpace),de=r.convert(z.type),Te=E(z.internalFormat,we,de,z.colorSpace),Ae=n.get(S),he=n.get(z);if(he.__renderTarget=S,!Ae.__hasExternalTextures){const _e=Math.max(1,S.width>>Y),Oe=Math.max(1,S.height>>Y);te===i.TEXTURE_3D||te===i.TEXTURE_2D_ARRAY?t.texImage3D(te,Y,Te,_e,Oe,S.depth,0,we,de,null):t.texImage2D(te,Y,Te,_e,Oe,0,we,de,null)}t.bindFramebuffer(i.FRAMEBUFFER,T),X(S)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,V,te,he.__webglTexture,0,Z(S)):(te===i.TEXTURE_2D||te>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&te<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,V,te,he.__webglTexture,Y),t.bindFramebuffer(i.FRAMEBUFFER,null)}function Ue(T,S,z){if(i.bindRenderbuffer(i.RENDERBUFFER,T),S.depthBuffer){const V=S.depthTexture,te=V&&V.isDepthTexture?V.type:null,Y=v(S.stencilBuffer,te),we=S.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,de=Z(S);X(S)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,de,Y,S.width,S.height):z?i.renderbufferStorageMultisample(i.RENDERBUFFER,de,Y,S.width,S.height):i.renderbufferStorage(i.RENDERBUFFER,Y,S.width,S.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,we,i.RENDERBUFFER,T)}else{const V=S.textures;for(let te=0;te<V.length;te++){const Y=V[te],we=r.convert(Y.format,Y.colorSpace),de=r.convert(Y.type),Te=E(Y.internalFormat,we,de,Y.colorSpace),Ae=Z(S);z&&X(S)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Ae,Te,S.width,S.height):X(S)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Ae,Te,S.width,S.height):i.renderbufferStorage(i.RENDERBUFFER,Te,S.width,S.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function be(T,S){if(S&&S.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,T),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const V=n.get(S.depthTexture);V.__renderTarget=S,(!V.__webglTexture||S.depthTexture.image.width!==S.width||S.depthTexture.image.height!==S.height)&&(S.depthTexture.image.width=S.width,S.depthTexture.image.height=S.height,S.depthTexture.needsUpdate=!0),F(S.depthTexture,0);const te=V.__webglTexture,Y=Z(S);if(S.depthTexture.format===Os)X(S)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,te,0,Y):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,te,0);else if(S.depthTexture.format===Bs)X(S)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,te,0,Y):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,te,0);else throw new Error("Unknown depthTexture format")}function et(T){const S=n.get(T),z=T.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==T.depthTexture){const V=T.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),V){const te=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,V.removeEventListener("dispose",te)};V.addEventListener("dispose",te),S.__depthDisposeCallback=te}S.__boundDepthTexture=V}if(T.depthTexture&&!S.__autoAllocateDepthBuffer){if(z)throw new Error("target.depthTexture not supported in Cube render targets");const V=T.texture.mipmaps;V&&V.length>0?be(S.__webglFramebuffer[0],T):be(S.__webglFramebuffer,T)}else if(z){S.__webglDepthbuffer=[];for(let V=0;V<6;V++)if(t.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer[V]),S.__webglDepthbuffer[V]===void 0)S.__webglDepthbuffer[V]=i.createRenderbuffer(),Ue(S.__webglDepthbuffer[V],T,!1);else{const te=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Y=S.__webglDepthbuffer[V];i.bindRenderbuffer(i.RENDERBUFFER,Y),i.framebufferRenderbuffer(i.FRAMEBUFFER,te,i.RENDERBUFFER,Y)}}else{const V=T.texture.mipmaps;if(V&&V.length>0?t.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=i.createRenderbuffer(),Ue(S.__webglDepthbuffer,T,!1);else{const te=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Y=S.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,Y),i.framebufferRenderbuffer(i.FRAMEBUFFER,te,i.RENDERBUFFER,Y)}}t.bindFramebuffer(i.FRAMEBUFFER,null)}function ct(T,S,z){const V=n.get(T);S!==void 0&&Ee(V.__webglFramebuffer,T,T.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),z!==void 0&&et(T)}function U(T){const S=T.texture,z=n.get(T),V=n.get(S);T.addEventListener("dispose",A);const te=T.textures,Y=T.isWebGLCubeRenderTarget===!0,we=te.length>1;if(we||(V.__webglTexture===void 0&&(V.__webglTexture=i.createTexture()),V.__version=S.version,o.memory.textures++),Y){z.__webglFramebuffer=[];for(let de=0;de<6;de++)if(S.mipmaps&&S.mipmaps.length>0){z.__webglFramebuffer[de]=[];for(let Te=0;Te<S.mipmaps.length;Te++)z.__webglFramebuffer[de][Te]=i.createFramebuffer()}else z.__webglFramebuffer[de]=i.createFramebuffer()}else{if(S.mipmaps&&S.mipmaps.length>0){z.__webglFramebuffer=[];for(let de=0;de<S.mipmaps.length;de++)z.__webglFramebuffer[de]=i.createFramebuffer()}else z.__webglFramebuffer=i.createFramebuffer();if(we)for(let de=0,Te=te.length;de<Te;de++){const Ae=n.get(te[de]);Ae.__webglTexture===void 0&&(Ae.__webglTexture=i.createTexture(),o.memory.textures++)}if(T.samples>0&&X(T)===!1){z.__webglMultisampledFramebuffer=i.createFramebuffer(),z.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,z.__webglMultisampledFramebuffer);for(let de=0;de<te.length;de++){const Te=te[de];z.__webglColorRenderbuffer[de]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,z.__webglColorRenderbuffer[de]);const Ae=r.convert(Te.format,Te.colorSpace),he=r.convert(Te.type),_e=E(Te.internalFormat,Ae,he,Te.colorSpace,T.isXRRenderTarget===!0),Oe=Z(T);i.renderbufferStorageMultisample(i.RENDERBUFFER,Oe,_e,T.width,T.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+de,i.RENDERBUFFER,z.__webglColorRenderbuffer[de])}i.bindRenderbuffer(i.RENDERBUFFER,null),T.depthBuffer&&(z.__webglDepthRenderbuffer=i.createRenderbuffer(),Ue(z.__webglDepthRenderbuffer,T,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(Y){t.bindTexture(i.TEXTURE_CUBE_MAP,V.__webglTexture),Fe(i.TEXTURE_CUBE_MAP,S);for(let de=0;de<6;de++)if(S.mipmaps&&S.mipmaps.length>0)for(let Te=0;Te<S.mipmaps.length;Te++)Ee(z.__webglFramebuffer[de][Te],T,S,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+de,Te);else Ee(z.__webglFramebuffer[de],T,S,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+de,0);m(S)&&d(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(we){for(let de=0,Te=te.length;de<Te;de++){const Ae=te[de],he=n.get(Ae);let _e=i.TEXTURE_2D;(T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(_e=T.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(_e,he.__webglTexture),Fe(_e,Ae),Ee(z.__webglFramebuffer,T,Ae,i.COLOR_ATTACHMENT0+de,_e,0),m(Ae)&&d(_e)}t.unbindTexture()}else{let de=i.TEXTURE_2D;if((T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(de=T.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(de,V.__webglTexture),Fe(de,S),S.mipmaps&&S.mipmaps.length>0)for(let Te=0;Te<S.mipmaps.length;Te++)Ee(z.__webglFramebuffer[Te],T,S,i.COLOR_ATTACHMENT0,de,Te);else Ee(z.__webglFramebuffer,T,S,i.COLOR_ATTACHMENT0,de,0);m(S)&&d(de),t.unbindTexture()}T.depthBuffer&&et(T)}function re(T){const S=T.textures;for(let z=0,V=S.length;z<V;z++){const te=S[z];if(m(te)){const Y=_(T),we=n.get(te).__webglTexture;t.bindTexture(Y,we),d(Y),t.unbindTexture()}}}const se=[],ee=[];function j(T){if(T.samples>0){if(X(T)===!1){const S=T.textures,z=T.width,V=T.height;let te=i.COLOR_BUFFER_BIT;const Y=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,we=n.get(T),de=S.length>1;if(de)for(let Ae=0;Ae<S.length;Ae++)t.bindFramebuffer(i.FRAMEBUFFER,we.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ae,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,we.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ae,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,we.__webglMultisampledFramebuffer);const Te=T.texture.mipmaps;Te&&Te.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,we.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,we.__webglFramebuffer);for(let Ae=0;Ae<S.length;Ae++){if(T.resolveDepthBuffer&&(T.depthBuffer&&(te|=i.DEPTH_BUFFER_BIT),T.stencilBuffer&&T.resolveStencilBuffer&&(te|=i.STENCIL_BUFFER_BIT)),de){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,we.__webglColorRenderbuffer[Ae]);const he=n.get(S[Ae]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,he,0)}i.blitFramebuffer(0,0,z,V,0,0,z,V,te,i.NEAREST),c===!0&&(se.length=0,ee.length=0,se.push(i.COLOR_ATTACHMENT0+Ae),T.depthBuffer&&T.resolveDepthBuffer===!1&&(se.push(Y),ee.push(Y),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,ee)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,se))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),de)for(let Ae=0;Ae<S.length;Ae++){t.bindFramebuffer(i.FRAMEBUFFER,we.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ae,i.RENDERBUFFER,we.__webglColorRenderbuffer[Ae]);const he=n.get(S[Ae]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,we.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ae,i.TEXTURE_2D,he,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,we.__webglMultisampledFramebuffer)}else if(T.depthBuffer&&T.resolveDepthBuffer===!1&&c){const S=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[S])}}}function Z(T){return Math.min(s.maxSamples,T.samples)}function X(T){const S=n.get(T);return T.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function W(T){const S=o.render.frame;h.get(T)!==S&&(h.set(T,S),T.update())}function ge(T,S){const z=T.colorSpace,V=T.format,te=T.type;return T.isCompressedTexture===!0||T.isVideoTexture===!0||z!==os&&z!==vn&&(ut.getTransfer(z)===gt?(V!==yn||te!==Rn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",z)),S}function ve(T){return typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement?(l.width=T.naturalWidth||T.width,l.height=T.naturalHeight||T.height):typeof VideoFrame<"u"&&T instanceof VideoFrame?(l.width=T.displayWidth,l.height=T.displayHeight):(l.width=T.width,l.height=T.height),l}this.allocateTextureUnit=I,this.resetTextureUnits=R,this.setTexture2D=F,this.setTexture2DArray=B,this.setTexture3D=q,this.setTextureCube=k,this.rebindTextures=ct,this.setupRenderTarget=U,this.updateRenderTargetMipmap=re,this.updateMultisampleRenderTarget=j,this.setupDepthRenderbuffer=et,this.setupFrameBufferTexture=Ee,this.useMultisampledRTT=X}function t1(i,e){function t(n,s=vn){let r;const o=ut.getTransfer(s);if(n===Rn)return i.UNSIGNED_BYTE;if(n===Ga)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Va)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Qc)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===eh)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Kc)return i.BYTE;if(n===jc)return i.SHORT;if(n===Ns)return i.UNSIGNED_SHORT;if(n===Ha)return i.INT;if(n===Ti)return i.UNSIGNED_INT;if(n===An)return i.FLOAT;if(n===Vs)return i.HALF_FLOAT;if(n===th)return i.ALPHA;if(n===nh)return i.RGB;if(n===yn)return i.RGBA;if(n===Os)return i.DEPTH_COMPONENT;if(n===Bs)return i.DEPTH_STENCIL;if(n===Wa)return i.RED;if(n===Xa)return i.RED_INTEGER;if(n===ih)return i.RG;if(n===qa)return i.RG_INTEGER;if(n===Ya)return i.RGBA_INTEGER;if(n===Cr||n===Rr||n===Pr||n===Lr)if(o===gt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Cr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Rr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Pr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Lr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Cr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Rr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Pr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Lr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===ea||n===ta||n===na||n===ia)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===ea)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===ta)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===na)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===ia)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===sa||n===ra||n===oa)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===sa||n===ra)return o===gt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===oa)return o===gt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===aa||n===la||n===ca||n===ha||n===ua||n===fa||n===da||n===pa||n===ma||n===ga||n===_a||n===xa||n===va||n===ya)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===aa)return o===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===la)return o===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===ca)return o===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===ha)return o===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===ua)return o===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===fa)return o===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===da)return o===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===pa)return o===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===ma)return o===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===ga)return o===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===_a)return o===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===xa)return o===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===va)return o===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===ya)return o===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Ma||n===Sa||n===Ea)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Ma)return o===gt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Sa)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Ea)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===ba||n===wa||n===Ta||n===Aa)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===ba)return r.COMPRESSED_RED_RGTC1_EXT;if(n===wa)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Ta)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Aa)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Fs?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}const n1=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,i1=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class s1{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){const n=new vh(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new si({vertexShader:n1,fragmentShader:i1,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Re(new Zt(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class r1 extends us{constructor(e,t){super();const n=this;let s=null,r=1,o=null,a="local-floor",c=1,l=null,h=null,u=null,f=null,p=null,g=null;const x=typeof XRWebGLBinding<"u",m=new s1,d={},_=t.getContextAttributes();let E=null,v=null;const C=[],P=[],A=new fe;let L=null;const y=new Jt;y.viewport=new xt;const M=new Jt;M.viewport=new xt;const b=[y,M],R=new Td;let I=null,N=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(K){let ae=C[K];return ae===void 0&&(ae=new yo,C[K]=ae),ae.getTargetRaySpace()},this.getControllerGrip=function(K){let ae=C[K];return ae===void 0&&(ae=new yo,C[K]=ae),ae.getGripSpace()},this.getHand=function(K){let ae=C[K];return ae===void 0&&(ae=new yo,C[K]=ae),ae.getHandSpace()};function F(K){const ae=P.indexOf(K.inputSource);if(ae===-1)return;const Ee=C[ae];Ee!==void 0&&(Ee.update(K.inputSource,K.frame,l||o),Ee.dispatchEvent({type:K.type,data:K.inputSource}))}function B(){s.removeEventListener("select",F),s.removeEventListener("selectstart",F),s.removeEventListener("selectend",F),s.removeEventListener("squeeze",F),s.removeEventListener("squeezestart",F),s.removeEventListener("squeezeend",F),s.removeEventListener("end",B),s.removeEventListener("inputsourceschange",q);for(let K=0;K<C.length;K++){const ae=P[K];ae!==null&&(P[K]=null,C[K].disconnect(ae))}I=null,N=null,m.reset();for(const K in d)delete d[K];e.setRenderTarget(E),p=null,f=null,u=null,s=null,v=null,$e.stop(),n.isPresenting=!1,e.setPixelRatio(L),e.setSize(A.width,A.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(K){r=K,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(K){a=K,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(K){l=K},this.getBaseLayer=function(){return f!==null?f:p},this.getBinding=function(){return u===null&&x&&(u=new XRWebGLBinding(s,t)),u},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(K){if(s=K,s!==null){if(E=e.getRenderTarget(),s.addEventListener("select",F),s.addEventListener("selectstart",F),s.addEventListener("selectend",F),s.addEventListener("squeeze",F),s.addEventListener("squeezestart",F),s.addEventListener("squeezeend",F),s.addEventListener("end",B),s.addEventListener("inputsourceschange",q),_.xrCompatible!==!0&&await t.makeXRCompatible(),L=e.getPixelRatio(),e.getSize(A),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let Ee=null,Ue=null,be=null;_.depth&&(be=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Ee=_.stencil?Bs:Os,Ue=_.stencil?Fs:Ti);const et={colorFormat:t.RGBA8,depthFormat:be,scaleFactor:r};u=this.getBinding(),f=u.createProjectionLayer(et),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),v=new Ai(f.textureWidth,f.textureHeight,{format:yn,type:Rn,depthTexture:new xh(f.textureWidth,f.textureHeight,Ue,void 0,void 0,void 0,void 0,void 0,void 0,Ee),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}else{const Ee={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,t,Ee),s.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),v=new Ai(p.framebufferWidth,p.framebufferHeight,{format:yn,type:Rn,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}v.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),$e.setContext(s),$e.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function q(K){for(let ae=0;ae<K.removed.length;ae++){const Ee=K.removed[ae],Ue=P.indexOf(Ee);Ue>=0&&(P[Ue]=null,C[Ue].disconnect(Ee))}for(let ae=0;ae<K.added.length;ae++){const Ee=K.added[ae];let Ue=P.indexOf(Ee);if(Ue===-1){for(let et=0;et<C.length;et++)if(et>=P.length){P.push(Ee),Ue=et;break}else if(P[et]===null){P[et]=Ee,Ue=et;break}if(Ue===-1)break}const be=C[Ue];be&&be.connect(Ee)}}const k=new D,Q=new D;function oe(K,ae,Ee){k.setFromMatrixPosition(ae.matrixWorld),Q.setFromMatrixPosition(Ee.matrixWorld);const Ue=k.distanceTo(Q),be=ae.projectionMatrix.elements,et=Ee.projectionMatrix.elements,ct=be[14]/(be[10]-1),U=be[14]/(be[10]+1),re=(be[9]+1)/be[5],se=(be[9]-1)/be[5],ee=(be[8]-1)/be[0],j=(et[8]+1)/et[0],Z=ct*ee,X=ct*j,W=Ue/(-ee+j),ge=W*-ee;if(ae.matrixWorld.decompose(K.position,K.quaternion,K.scale),K.translateX(ge),K.translateZ(W),K.matrixWorld.compose(K.position,K.quaternion,K.scale),K.matrixWorldInverse.copy(K.matrixWorld).invert(),be[10]===-1)K.projectionMatrix.copy(ae.projectionMatrix),K.projectionMatrixInverse.copy(ae.projectionMatrixInverse);else{const ve=ct+W,T=U+W,S=Z-ge,z=X+(Ue-ge),V=re*U/T*ve,te=se*U/T*ve;K.projectionMatrix.makePerspective(S,z,V,te,ve,T),K.projectionMatrixInverse.copy(K.projectionMatrix).invert()}}function me(K,ae){ae===null?K.matrixWorld.copy(K.matrix):K.matrixWorld.multiplyMatrices(ae.matrixWorld,K.matrix),K.matrixWorldInverse.copy(K.matrixWorld).invert()}this.updateCamera=function(K){if(s===null)return;let ae=K.near,Ee=K.far;m.texture!==null&&(m.depthNear>0&&(ae=m.depthNear),m.depthFar>0&&(Ee=m.depthFar)),R.near=M.near=y.near=ae,R.far=M.far=y.far=Ee,(I!==R.near||N!==R.far)&&(s.updateRenderState({depthNear:R.near,depthFar:R.far}),I=R.near,N=R.far),R.layers.mask=K.layers.mask|6,y.layers.mask=R.layers.mask&3,M.layers.mask=R.layers.mask&5;const Ue=K.parent,be=R.cameras;me(R,Ue);for(let et=0;et<be.length;et++)me(be[et],Ue);be.length===2?oe(R,y,M):R.projectionMatrix.copy(y.projectionMatrix),Fe(K,R,Ue)};function Fe(K,ae,Ee){Ee===null?K.matrix.copy(ae.matrixWorld):(K.matrix.copy(Ee.matrixWorld),K.matrix.invert(),K.matrix.multiply(ae.matrixWorld)),K.matrix.decompose(K.position,K.quaternion,K.scale),K.updateMatrixWorld(!0),K.projectionMatrix.copy(ae.projectionMatrix),K.projectionMatrixInverse.copy(ae.projectionMatrixInverse),K.isPerspectiveCamera&&(K.fov=Ra*2*Math.atan(1/K.projectionMatrix.elements[5]),K.zoom=1)}this.getCamera=function(){return R},this.getFoveation=function(){if(!(f===null&&p===null))return c},this.setFoveation=function(K){c=K,f!==null&&(f.fixedFoveation=K),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=K)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(R)},this.getCameraTexture=function(K){return d[K]};let Ye=null;function je(K,ae){if(h=ae.getViewerPose(l||o),g=ae,h!==null){const Ee=h.views;p!==null&&(e.setRenderTargetFramebuffer(v,p.framebuffer),e.setRenderTarget(v));let Ue=!1;Ee.length!==R.cameras.length&&(R.cameras.length=0,Ue=!0);for(let U=0;U<Ee.length;U++){const re=Ee[U];let se=null;if(p!==null)se=p.getViewport(re);else{const j=u.getViewSubImage(f,re);se=j.viewport,U===0&&(e.setRenderTargetTextures(v,j.colorTexture,j.depthStencilTexture),e.setRenderTarget(v))}let ee=b[U];ee===void 0&&(ee=new Jt,ee.layers.enable(U),ee.viewport=new xt,b[U]=ee),ee.matrix.fromArray(re.transform.matrix),ee.matrix.decompose(ee.position,ee.quaternion,ee.scale),ee.projectionMatrix.fromArray(re.projectionMatrix),ee.projectionMatrixInverse.copy(ee.projectionMatrix).invert(),ee.viewport.set(se.x,se.y,se.width,se.height),U===0&&(R.matrix.copy(ee.matrix),R.matrix.decompose(R.position,R.quaternion,R.scale)),Ue===!0&&R.cameras.push(ee)}const be=s.enabledFeatures;if(be&&be.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&x){u=n.getBinding();const U=u.getDepthInformation(Ee[0]);U&&U.isValid&&U.texture&&m.init(U,s.renderState)}if(be&&be.includes("camera-access")&&x){e.state.unbindTexture(),u=n.getBinding();for(let U=0;U<Ee.length;U++){const re=Ee[U].camera;if(re){let se=d[re];se||(se=new vh,d[re]=se);const ee=u.getCameraImage(re);se.sourceTexture=ee}}}}for(let Ee=0;Ee<C.length;Ee++){const Ue=P[Ee],be=C[Ee];Ue!==null&&be!==void 0&&be.update(Ue,ae,l||o)}Ye&&Ye(K,ae),ae.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ae}),g=null}const $e=new Rh;$e.setAnimationLoop(je),this.setAnimationLoop=function(K){Ye=K},this.dispose=function(){}}}const pi=new Xt,o1=new lt;function a1(i,e){function t(m,d){m.matrixAutoUpdate===!0&&m.updateMatrix(),d.value.copy(m.matrix)}function n(m,d){d.color.getRGB(m.fogColor.value,fh(i)),d.isFog?(m.fogNear.value=d.near,m.fogFar.value=d.far):d.isFogExp2&&(m.fogDensity.value=d.density)}function s(m,d,_,E,v){d.isMeshBasicMaterial||d.isMeshLambertMaterial?r(m,d):d.isMeshToonMaterial?(r(m,d),u(m,d)):d.isMeshPhongMaterial?(r(m,d),h(m,d)):d.isMeshStandardMaterial?(r(m,d),f(m,d),d.isMeshPhysicalMaterial&&p(m,d,v)):d.isMeshMatcapMaterial?(r(m,d),g(m,d)):d.isMeshDepthMaterial?r(m,d):d.isMeshDistanceMaterial?(r(m,d),x(m,d)):d.isMeshNormalMaterial?r(m,d):d.isLineBasicMaterial?(o(m,d),d.isLineDashedMaterial&&a(m,d)):d.isPointsMaterial?c(m,d,_,E):d.isSpriteMaterial?l(m,d):d.isShadowMaterial?(m.color.value.copy(d.color),m.opacity.value=d.opacity):d.isShaderMaterial&&(d.uniformsNeedUpdate=!1)}function r(m,d){m.opacity.value=d.opacity,d.color&&m.diffuse.value.copy(d.color),d.emissive&&m.emissive.value.copy(d.emissive).multiplyScalar(d.emissiveIntensity),d.map&&(m.map.value=d.map,t(d.map,m.mapTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,t(d.alphaMap,m.alphaMapTransform)),d.bumpMap&&(m.bumpMap.value=d.bumpMap,t(d.bumpMap,m.bumpMapTransform),m.bumpScale.value=d.bumpScale,d.side===qt&&(m.bumpScale.value*=-1)),d.normalMap&&(m.normalMap.value=d.normalMap,t(d.normalMap,m.normalMapTransform),m.normalScale.value.copy(d.normalScale),d.side===qt&&m.normalScale.value.negate()),d.displacementMap&&(m.displacementMap.value=d.displacementMap,t(d.displacementMap,m.displacementMapTransform),m.displacementScale.value=d.displacementScale,m.displacementBias.value=d.displacementBias),d.emissiveMap&&(m.emissiveMap.value=d.emissiveMap,t(d.emissiveMap,m.emissiveMapTransform)),d.specularMap&&(m.specularMap.value=d.specularMap,t(d.specularMap,m.specularMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest);const _=e.get(d),E=_.envMap,v=_.envMapRotation;E&&(m.envMap.value=E,pi.copy(v),pi.x*=-1,pi.y*=-1,pi.z*=-1,E.isCubeTexture&&E.isRenderTargetTexture===!1&&(pi.y*=-1,pi.z*=-1),m.envMapRotation.value.setFromMatrix4(o1.makeRotationFromEuler(pi)),m.flipEnvMap.value=E.isCubeTexture&&E.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=d.reflectivity,m.ior.value=d.ior,m.refractionRatio.value=d.refractionRatio),d.lightMap&&(m.lightMap.value=d.lightMap,m.lightMapIntensity.value=d.lightMapIntensity,t(d.lightMap,m.lightMapTransform)),d.aoMap&&(m.aoMap.value=d.aoMap,m.aoMapIntensity.value=d.aoMapIntensity,t(d.aoMap,m.aoMapTransform))}function o(m,d){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,d.map&&(m.map.value=d.map,t(d.map,m.mapTransform))}function a(m,d){m.dashSize.value=d.dashSize,m.totalSize.value=d.dashSize+d.gapSize,m.scale.value=d.scale}function c(m,d,_,E){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,m.size.value=d.size*_,m.scale.value=E*.5,d.map&&(m.map.value=d.map,t(d.map,m.uvTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,t(d.alphaMap,m.alphaMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest)}function l(m,d){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,m.rotation.value=d.rotation,d.map&&(m.map.value=d.map,t(d.map,m.mapTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,t(d.alphaMap,m.alphaMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest)}function h(m,d){m.specular.value.copy(d.specular),m.shininess.value=Math.max(d.shininess,1e-4)}function u(m,d){d.gradientMap&&(m.gradientMap.value=d.gradientMap)}function f(m,d){m.metalness.value=d.metalness,d.metalnessMap&&(m.metalnessMap.value=d.metalnessMap,t(d.metalnessMap,m.metalnessMapTransform)),m.roughness.value=d.roughness,d.roughnessMap&&(m.roughnessMap.value=d.roughnessMap,t(d.roughnessMap,m.roughnessMapTransform)),d.envMap&&(m.envMapIntensity.value=d.envMapIntensity)}function p(m,d,_){m.ior.value=d.ior,d.sheen>0&&(m.sheenColor.value.copy(d.sheenColor).multiplyScalar(d.sheen),m.sheenRoughness.value=d.sheenRoughness,d.sheenColorMap&&(m.sheenColorMap.value=d.sheenColorMap,t(d.sheenColorMap,m.sheenColorMapTransform)),d.sheenRoughnessMap&&(m.sheenRoughnessMap.value=d.sheenRoughnessMap,t(d.sheenRoughnessMap,m.sheenRoughnessMapTransform))),d.clearcoat>0&&(m.clearcoat.value=d.clearcoat,m.clearcoatRoughness.value=d.clearcoatRoughness,d.clearcoatMap&&(m.clearcoatMap.value=d.clearcoatMap,t(d.clearcoatMap,m.clearcoatMapTransform)),d.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=d.clearcoatRoughnessMap,t(d.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),d.clearcoatNormalMap&&(m.clearcoatNormalMap.value=d.clearcoatNormalMap,t(d.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(d.clearcoatNormalScale),d.side===qt&&m.clearcoatNormalScale.value.negate())),d.dispersion>0&&(m.dispersion.value=d.dispersion),d.iridescence>0&&(m.iridescence.value=d.iridescence,m.iridescenceIOR.value=d.iridescenceIOR,m.iridescenceThicknessMinimum.value=d.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=d.iridescenceThicknessRange[1],d.iridescenceMap&&(m.iridescenceMap.value=d.iridescenceMap,t(d.iridescenceMap,m.iridescenceMapTransform)),d.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=d.iridescenceThicknessMap,t(d.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),d.transmission>0&&(m.transmission.value=d.transmission,m.transmissionSamplerMap.value=_.texture,m.transmissionSamplerSize.value.set(_.width,_.height),d.transmissionMap&&(m.transmissionMap.value=d.transmissionMap,t(d.transmissionMap,m.transmissionMapTransform)),m.thickness.value=d.thickness,d.thicknessMap&&(m.thicknessMap.value=d.thicknessMap,t(d.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=d.attenuationDistance,m.attenuationColor.value.copy(d.attenuationColor)),d.anisotropy>0&&(m.anisotropyVector.value.set(d.anisotropy*Math.cos(d.anisotropyRotation),d.anisotropy*Math.sin(d.anisotropyRotation)),d.anisotropyMap&&(m.anisotropyMap.value=d.anisotropyMap,t(d.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=d.specularIntensity,m.specularColor.value.copy(d.specularColor),d.specularColorMap&&(m.specularColorMap.value=d.specularColorMap,t(d.specularColorMap,m.specularColorMapTransform)),d.specularIntensityMap&&(m.specularIntensityMap.value=d.specularIntensityMap,t(d.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,d){d.matcap&&(m.matcap.value=d.matcap)}function x(m,d){const _=e.get(d).light;m.referencePosition.value.setFromMatrixPosition(_.matrixWorld),m.nearDistance.value=_.shadow.camera.near,m.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function l1(i,e,t,n){let s={},r={},o=[];const a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(_,E){const v=E.program;n.uniformBlockBinding(_,v)}function l(_,E){let v=s[_.id];v===void 0&&(g(_),v=h(_),s[_.id]=v,_.addEventListener("dispose",m));const C=E.program;n.updateUBOMapping(_,C);const P=e.render.frame;r[_.id]!==P&&(f(_),r[_.id]=P)}function h(_){const E=u();_.__bindingPointIndex=E;const v=i.createBuffer(),C=_.__size,P=_.usage;return i.bindBuffer(i.UNIFORM_BUFFER,v),i.bufferData(i.UNIFORM_BUFFER,C,P),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,E,v),v}function u(){for(let _=0;_<a;_++)if(o.indexOf(_)===-1)return o.push(_),_;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(_){const E=s[_.id],v=_.uniforms,C=_.__cache;i.bindBuffer(i.UNIFORM_BUFFER,E);for(let P=0,A=v.length;P<A;P++){const L=Array.isArray(v[P])?v[P]:[v[P]];for(let y=0,M=L.length;y<M;y++){const b=L[y];if(p(b,P,y,C)===!0){const R=b.__offset,I=Array.isArray(b.value)?b.value:[b.value];let N=0;for(let F=0;F<I.length;F++){const B=I[F],q=x(B);typeof B=="number"||typeof B=="boolean"?(b.__data[0]=B,i.bufferSubData(i.UNIFORM_BUFFER,R+N,b.__data)):B.isMatrix3?(b.__data[0]=B.elements[0],b.__data[1]=B.elements[1],b.__data[2]=B.elements[2],b.__data[3]=0,b.__data[4]=B.elements[3],b.__data[5]=B.elements[4],b.__data[6]=B.elements[5],b.__data[7]=0,b.__data[8]=B.elements[6],b.__data[9]=B.elements[7],b.__data[10]=B.elements[8],b.__data[11]=0):(B.toArray(b.__data,N),N+=q.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,R,b.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function p(_,E,v,C){const P=_.value,A=E+"_"+v;if(C[A]===void 0)return typeof P=="number"||typeof P=="boolean"?C[A]=P:C[A]=P.clone(),!0;{const L=C[A];if(typeof P=="number"||typeof P=="boolean"){if(L!==P)return C[A]=P,!0}else if(L.equals(P)===!1)return L.copy(P),!0}return!1}function g(_){const E=_.uniforms;let v=0;const C=16;for(let A=0,L=E.length;A<L;A++){const y=Array.isArray(E[A])?E[A]:[E[A]];for(let M=0,b=y.length;M<b;M++){const R=y[M],I=Array.isArray(R.value)?R.value:[R.value];for(let N=0,F=I.length;N<F;N++){const B=I[N],q=x(B),k=v%C,Q=k%q.boundary,oe=k+Q;v+=Q,oe!==0&&C-oe<q.storage&&(v+=C-oe),R.__data=new Float32Array(q.storage/Float32Array.BYTES_PER_ELEMENT),R.__offset=v,v+=q.storage}}}const P=v%C;return P>0&&(v+=C-P),_.__size=v,_.__cache={},this}function x(_){const E={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(E.boundary=4,E.storage=4):_.isVector2?(E.boundary=8,E.storage=8):_.isVector3||_.isColor?(E.boundary=16,E.storage=12):_.isVector4?(E.boundary=16,E.storage=16):_.isMatrix3?(E.boundary=48,E.storage=48):_.isMatrix4?(E.boundary=64,E.storage=64):_.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",_),E}function m(_){const E=_.target;E.removeEventListener("dispose",m);const v=o.indexOf(E.__bindingPointIndex);o.splice(v,1),i.deleteBuffer(s[E.id]),delete s[E.id],delete r[E.id]}function d(){for(const _ in s)i.deleteBuffer(s[_]);o=[],s={},r={}}return{bind:c,update:l,dispose:d}}class c1{constructor(e={}){const{canvas:t=sf(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:f=!1}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=o;const g=new Uint32Array(4),x=new Int32Array(4);let m=null,d=null;const _=[],E=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ti,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const v=this;let C=!1;this._outputColorSpace=tn;let P=0,A=0,L=null,y=-1,M=null;const b=new xt,R=new xt;let I=null;const N=new Ne(0);let F=0,B=t.width,q=t.height,k=1,Q=null,oe=null;const me=new xt(0,0,B,q),Fe=new xt(0,0,B,q);let Ye=!1;const je=new Ka;let $e=!1,K=!1;const ae=new lt,Ee=new D,Ue=new xt,be={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let et=!1;function ct(){return L===null?k:1}let U=n;function re(w,H){return t.getContext(w,H)}try{const w={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${ka}`),t.addEventListener("webglcontextlost",ue,!1),t.addEventListener("webglcontextrestored",Me,!1),t.addEventListener("webglcontextcreationerror",le,!1),U===null){const H="webgl2";if(U=re(H,w),U===null)throw re(H)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(w){throw console.error("THREE.WebGLRenderer: "+w.message),w}let se,ee,j,Z,X,W,ge,ve,T,S,z,V,te,Y,we,de,Te,Ae,he,_e,Oe,Pe,xe,qe;function O(){se=new v0(U),se.init(),Pe=new t1(U,se),ee=new f0(U,se,e,Pe),j=new Qg(U,se),ee.reversedDepthBuffer&&f&&j.buffers.depth.setReversed(!0),Z=new S0(U),X=new kg,W=new e1(U,se,j,X,ee,Pe,Z),ge=new p0(v),ve=new x0(v),T=new Cd(U),xe=new h0(U,T),S=new y0(U,T,Z,xe),z=new b0(U,S,T,Z),he=new E0(U,ee,W),de=new d0(X),V=new zg(v,ge,ve,se,ee,xe,de),te=new a1(v,X),Y=new Gg,we=new $g(se),Ae=new c0(v,ge,ve,j,z,p,c),Te=new Kg(v,z,ee),qe=new l1(U,Z,ee,j),_e=new u0(U,se,Z),Oe=new M0(U,se,Z),Z.programs=V.programs,v.capabilities=ee,v.extensions=se,v.properties=X,v.renderLists=Y,v.shadowMap=Te,v.state=j,v.info=Z}O();const ie=new r1(v,U);this.xr=ie,this.getContext=function(){return U},this.getContextAttributes=function(){return U.getContextAttributes()},this.forceContextLoss=function(){const w=se.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){const w=se.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return k},this.setPixelRatio=function(w){w!==void 0&&(k=w,this.setSize(B,q,!1))},this.getSize=function(w){return w.set(B,q)},this.setSize=function(w,H,$=!0){if(ie.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}B=w,q=H,t.width=Math.floor(w*k),t.height=Math.floor(H*k),$===!0&&(t.style.width=w+"px",t.style.height=H+"px"),this.setViewport(0,0,w,H)},this.getDrawingBufferSize=function(w){return w.set(B*k,q*k).floor()},this.setDrawingBufferSize=function(w,H,$){B=w,q=H,k=$,t.width=Math.floor(w*$),t.height=Math.floor(H*$),this.setViewport(0,0,w,H)},this.getCurrentViewport=function(w){return w.copy(b)},this.getViewport=function(w){return w.copy(me)},this.setViewport=function(w,H,$,J){w.isVector4?me.set(w.x,w.y,w.z,w.w):me.set(w,H,$,J),j.viewport(b.copy(me).multiplyScalar(k).round())},this.getScissor=function(w){return w.copy(Fe)},this.setScissor=function(w,H,$,J){w.isVector4?Fe.set(w.x,w.y,w.z,w.w):Fe.set(w,H,$,J),j.scissor(R.copy(Fe).multiplyScalar(k).round())},this.getScissorTest=function(){return Ye},this.setScissorTest=function(w){j.setScissorTest(Ye=w)},this.setOpaqueSort=function(w){Q=w},this.setTransparentSort=function(w){oe=w},this.getClearColor=function(w){return w.copy(Ae.getClearColor())},this.setClearColor=function(){Ae.setClearColor(...arguments)},this.getClearAlpha=function(){return Ae.getClearAlpha()},this.setClearAlpha=function(){Ae.setClearAlpha(...arguments)},this.clear=function(w=!0,H=!0,$=!0){let J=0;if(w){let G=!1;if(L!==null){const pe=L.texture.format;G=pe===Ya||pe===qa||pe===Xa}if(G){const pe=L.texture.type,Se=pe===Rn||pe===Ti||pe===Ns||pe===Fs||pe===Ga||pe===Va,Le=Ae.getClearColor(),Ce=Ae.getClearAlpha(),Ge=Le.r,Ve=Le.g,Be=Le.b;Se?(g[0]=Ge,g[1]=Ve,g[2]=Be,g[3]=Ce,U.clearBufferuiv(U.COLOR,0,g)):(x[0]=Ge,x[1]=Ve,x[2]=Be,x[3]=Ce,U.clearBufferiv(U.COLOR,0,x))}else J|=U.COLOR_BUFFER_BIT}H&&(J|=U.DEPTH_BUFFER_BIT),$&&(J|=U.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),U.clear(J)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",ue,!1),t.removeEventListener("webglcontextrestored",Me,!1),t.removeEventListener("webglcontextcreationerror",le,!1),Ae.dispose(),Y.dispose(),we.dispose(),X.dispose(),ge.dispose(),ve.dispose(),z.dispose(),xe.dispose(),qe.dispose(),V.dispose(),ie.dispose(),ie.removeEventListener("sessionstart",Mn),ie.removeEventListener("sessionend",ol),ai.stop()};function ue(w){w.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),C=!0}function Me(){console.log("THREE.WebGLRenderer: Context Restored."),C=!1;const w=Z.autoReset,H=Te.enabled,$=Te.autoUpdate,J=Te.needsUpdate,G=Te.type;O(),Z.autoReset=w,Te.enabled=H,Te.autoUpdate=$,Te.needsUpdate=J,Te.type=G}function le(w){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function ne(w){const H=w.target;H.removeEventListener("dispose",ne),De(H)}function De(w){Je(w),X.remove(w)}function Je(w){const H=X.get(w).programs;H!==void 0&&(H.forEach(function($){V.releaseProgram($)}),w.isShaderMaterial&&V.releaseShaderCache(w))}this.renderBufferDirect=function(w,H,$,J,G,pe){H===null&&(H=be);const Se=G.isMesh&&G.matrixWorld.determinant()<0,Le=zh(w,H,$,J,G);j.setMaterial(J,Se);let Ce=$.index,Ge=1;if(J.wireframe===!0){if(Ce=S.getWireframeAttribute($),Ce===void 0)return;Ge=2}const Ve=$.drawRange,Be=$.attributes.position;let rt=Ve.start*Ge,mt=(Ve.start+Ve.count)*Ge;pe!==null&&(rt=Math.max(rt,pe.start*Ge),mt=Math.min(mt,(pe.start+pe.count)*Ge)),Ce!==null?(rt=Math.max(rt,0),mt=Math.min(mt,Ce.count)):Be!=null&&(rt=Math.max(rt,0),mt=Math.min(mt,Be.count));const Tt=mt-rt;if(Tt<0||Tt===1/0)return;xe.setup(G,J,Le,$,Ce);let Mt,vt=_e;if(Ce!==null&&(Mt=T.get(Ce),vt=Oe,vt.setIndex(Mt)),G.isMesh)J.wireframe===!0?(j.setLineWidth(J.wireframeLinewidth*ct()),vt.setMode(U.LINES)):vt.setMode(U.TRIANGLES);else if(G.isLine){let ke=J.linewidth;ke===void 0&&(ke=1),j.setLineWidth(ke*ct()),G.isLineSegments?vt.setMode(U.LINES):G.isLineLoop?vt.setMode(U.LINE_LOOP):vt.setMode(U.LINE_STRIP)}else G.isPoints?vt.setMode(U.POINTS):G.isSprite&&vt.setMode(U.TRIANGLES);if(G.isBatchedMesh)if(G._multiDrawInstances!==null)zs("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),vt.renderMultiDrawInstances(G._multiDrawStarts,G._multiDrawCounts,G._multiDrawCount,G._multiDrawInstances);else if(se.get("WEBGL_multi_draw"))vt.renderMultiDraw(G._multiDrawStarts,G._multiDrawCounts,G._multiDrawCount);else{const ke=G._multiDrawStarts,Et=G._multiDrawCounts,ht=G._multiDrawCount,Kt=Ce?T.get(Ce).bytesPerElement:1,Li=X.get(J).currentProgram.getUniforms();for(let jt=0;jt<ht;jt++)Li.setValue(U,"_gl_DrawID",jt),vt.render(ke[jt]/Kt,Et[jt])}else if(G.isInstancedMesh)vt.renderInstances(rt,Tt,G.count);else if($.isInstancedBufferGeometry){const ke=$._maxInstanceCount!==void 0?$._maxInstanceCount:1/0,Et=Math.min($.instanceCount,ke);vt.renderInstances(rt,Tt,Et)}else vt.render(rt,Tt)};function yt(w,H,$){w.transparent===!0&&w.side===Pt&&w.forceSinglePass===!1?(w.side=qt,w.needsUpdate=!0,Xs(w,H,$),w.side=ii,w.needsUpdate=!0,Xs(w,H,$),w.side=Pt):Xs(w,H,$)}this.compile=function(w,H,$=null){$===null&&($=w),d=we.get($),d.init(H),E.push(d),$.traverseVisible(function(G){G.isLight&&G.layers.test(H.layers)&&(d.pushLight(G),G.castShadow&&d.pushShadow(G))}),w!==$&&w.traverseVisible(function(G){G.isLight&&G.layers.test(H.layers)&&(d.pushLight(G),G.castShadow&&d.pushShadow(G))}),d.setupLights();const J=new Set;return w.traverse(function(G){if(!(G.isMesh||G.isPoints||G.isLine||G.isSprite))return;const pe=G.material;if(pe)if(Array.isArray(pe))for(let Se=0;Se<pe.length;Se++){const Le=pe[Se];yt(Le,$,G),J.add(Le)}else yt(pe,$,G),J.add(pe)}),d=E.pop(),J},this.compileAsync=function(w,H,$=null){const J=this.compile(w,H,$);return new Promise(G=>{function pe(){if(J.forEach(function(Se){X.get(Se).currentProgram.isReady()&&J.delete(Se)}),J.size===0){G(w);return}setTimeout(pe,10)}se.get("KHR_parallel_shader_compile")!==null?pe():setTimeout(pe,10)})};let pt=null;function Ln(w){pt&&pt(w)}function Mn(){ai.stop()}function ol(){ai.start()}const ai=new Rh;ai.setAnimationLoop(Ln),typeof self<"u"&&ai.setContext(self),this.setAnimationLoop=function(w){pt=w,ie.setAnimationLoop(w),w===null?ai.stop():ai.start()},ie.addEventListener("sessionstart",Mn),ie.addEventListener("sessionend",ol),this.render=function(w,H){if(H!==void 0&&H.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(C===!0)return;if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),H.parent===null&&H.matrixWorldAutoUpdate===!0&&H.updateMatrixWorld(),ie.enabled===!0&&ie.isPresenting===!0&&(ie.cameraAutoUpdate===!0&&ie.updateCamera(H),H=ie.getCamera()),w.isScene===!0&&w.onBeforeRender(v,w,H,L),d=we.get(w,E.length),d.init(H),E.push(d),ae.multiplyMatrices(H.projectionMatrix,H.matrixWorldInverse),je.setFromProjectionMatrix(ae,Cn,H.reversedDepth),K=this.localClippingEnabled,$e=de.init(this.clippingPlanes,K),m=Y.get(w,_.length),m.init(),_.push(m),ie.enabled===!0&&ie.isPresenting===!0){const pe=v.xr.getDepthSensingMesh();pe!==null&&Yr(pe,H,-1/0,v.sortObjects)}Yr(w,H,0,v.sortObjects),m.finish(),v.sortObjects===!0&&m.sort(Q,oe),et=ie.enabled===!1||ie.isPresenting===!1||ie.hasDepthSensing()===!1,et&&Ae.addToRenderList(m,w),this.info.render.frame++,$e===!0&&de.beginShadows();const $=d.state.shadowsArray;Te.render($,w,H),$e===!0&&de.endShadows(),this.info.autoReset===!0&&this.info.reset();const J=m.opaque,G=m.transmissive;if(d.setupLights(),H.isArrayCamera){const pe=H.cameras;if(G.length>0)for(let Se=0,Le=pe.length;Se<Le;Se++){const Ce=pe[Se];ll(J,G,w,Ce)}et&&Ae.render(w);for(let Se=0,Le=pe.length;Se<Le;Se++){const Ce=pe[Se];al(m,w,Ce,Ce.viewport)}}else G.length>0&&ll(J,G,w,H),et&&Ae.render(w),al(m,w,H);L!==null&&A===0&&(W.updateMultisampleRenderTarget(L),W.updateRenderTargetMipmap(L)),w.isScene===!0&&w.onAfterRender(v,w,H),xe.resetDefaultState(),y=-1,M=null,E.pop(),E.length>0?(d=E[E.length-1],$e===!0&&de.setGlobalState(v.clippingPlanes,d.state.camera)):d=null,_.pop(),_.length>0?m=_[_.length-1]:m=null};function Yr(w,H,$,J){if(w.visible===!1)return;if(w.layers.test(H.layers)){if(w.isGroup)$=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(H);else if(w.isLight)d.pushLight(w),w.castShadow&&d.pushShadow(w);else if(w.isSprite){if(!w.frustumCulled||je.intersectsSprite(w)){J&&Ue.setFromMatrixPosition(w.matrixWorld).applyMatrix4(ae);const Se=z.update(w),Le=w.material;Le.visible&&m.push(w,Se,Le,$,Ue.z,null)}}else if((w.isMesh||w.isLine||w.isPoints)&&(!w.frustumCulled||je.intersectsObject(w))){const Se=z.update(w),Le=w.material;if(J&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),Ue.copy(w.boundingSphere.center)):(Se.boundingSphere===null&&Se.computeBoundingSphere(),Ue.copy(Se.boundingSphere.center)),Ue.applyMatrix4(w.matrixWorld).applyMatrix4(ae)),Array.isArray(Le)){const Ce=Se.groups;for(let Ge=0,Ve=Ce.length;Ge<Ve;Ge++){const Be=Ce[Ge],rt=Le[Be.materialIndex];rt&&rt.visible&&m.push(w,Se,rt,$,Ue.z,Be)}}else Le.visible&&m.push(w,Se,Le,$,Ue.z,null)}}const pe=w.children;for(let Se=0,Le=pe.length;Se<Le;Se++)Yr(pe[Se],H,$,J)}function al(w,H,$,J){const G=w.opaque,pe=w.transmissive,Se=w.transparent;d.setupLightsView($),$e===!0&&de.setGlobalState(v.clippingPlanes,$),J&&j.viewport(b.copy(J)),G.length>0&&Ws(G,H,$),pe.length>0&&Ws(pe,H,$),Se.length>0&&Ws(Se,H,$),j.buffers.depth.setTest(!0),j.buffers.depth.setMask(!0),j.buffers.color.setMask(!0),j.setPolygonOffset(!1)}function ll(w,H,$,J){if(($.isScene===!0?$.overrideMaterial:null)!==null)return;d.state.transmissionRenderTarget[J.id]===void 0&&(d.state.transmissionRenderTarget[J.id]=new Ai(1,1,{generateMipmaps:!0,type:se.has("EXT_color_buffer_half_float")||se.has("EXT_color_buffer_float")?Vs:Rn,minFilter:Mi,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ut.workingColorSpace}));const pe=d.state.transmissionRenderTarget[J.id],Se=J.viewport||b;pe.setSize(Se.z*v.transmissionResolutionScale,Se.w*v.transmissionResolutionScale);const Le=v.getRenderTarget(),Ce=v.getActiveCubeFace(),Ge=v.getActiveMipmapLevel();v.setRenderTarget(pe),v.getClearColor(N),F=v.getClearAlpha(),F<1&&v.setClearColor(16777215,.5),v.clear(),et&&Ae.render($);const Ve=v.toneMapping;v.toneMapping=ti;const Be=J.viewport;if(J.viewport!==void 0&&(J.viewport=void 0),d.setupLightsView(J),$e===!0&&de.setGlobalState(v.clippingPlanes,J),Ws(w,$,J),W.updateMultisampleRenderTarget(pe),W.updateRenderTargetMipmap(pe),se.has("WEBGL_multisampled_render_to_texture")===!1){let rt=!1;for(let mt=0,Tt=H.length;mt<Tt;mt++){const Mt=H[mt],vt=Mt.object,ke=Mt.geometry,Et=Mt.material,ht=Mt.group;if(Et.side===Pt&&vt.layers.test(J.layers)){const Kt=Et.side;Et.side=qt,Et.needsUpdate=!0,cl(vt,$,J,ke,Et,ht),Et.side=Kt,Et.needsUpdate=!0,rt=!0}}rt===!0&&(W.updateMultisampleRenderTarget(pe),W.updateRenderTargetMipmap(pe))}v.setRenderTarget(Le,Ce,Ge),v.setClearColor(N,F),Be!==void 0&&(J.viewport=Be),v.toneMapping=Ve}function Ws(w,H,$){const J=H.isScene===!0?H.overrideMaterial:null;for(let G=0,pe=w.length;G<pe;G++){const Se=w[G],Le=Se.object,Ce=Se.geometry,Ge=Se.group;let Ve=Se.material;Ve.allowOverride===!0&&J!==null&&(Ve=J),Le.layers.test($.layers)&&cl(Le,H,$,Ce,Ve,Ge)}}function cl(w,H,$,J,G,pe){w.onBeforeRender(v,H,$,J,G,pe),w.modelViewMatrix.multiplyMatrices($.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),G.onBeforeRender(v,H,$,J,w,pe),G.transparent===!0&&G.side===Pt&&G.forceSinglePass===!1?(G.side=qt,G.needsUpdate=!0,v.renderBufferDirect($,H,J,G,w,pe),G.side=ii,G.needsUpdate=!0,v.renderBufferDirect($,H,J,G,w,pe),G.side=Pt):v.renderBufferDirect($,H,J,G,w,pe),w.onAfterRender(v,H,$,J,G,pe)}function Xs(w,H,$){H.isScene!==!0&&(H=be);const J=X.get(w),G=d.state.lights,pe=d.state.shadowsArray,Se=G.state.version,Le=V.getParameters(w,G.state,pe,H,$),Ce=V.getProgramCacheKey(Le);let Ge=J.programs;J.environment=w.isMeshStandardMaterial?H.environment:null,J.fog=H.fog,J.envMap=(w.isMeshStandardMaterial?ve:ge).get(w.envMap||J.environment),J.envMapRotation=J.environment!==null&&w.envMap===null?H.environmentRotation:w.envMapRotation,Ge===void 0&&(w.addEventListener("dispose",ne),Ge=new Map,J.programs=Ge);let Ve=Ge.get(Ce);if(Ve!==void 0){if(J.currentProgram===Ve&&J.lightsStateVersion===Se)return ul(w,Le),Ve}else Le.uniforms=V.getUniforms(w),w.onBeforeCompile(Le,v),Ve=V.acquireProgram(Le,Ce),Ge.set(Ce,Ve),J.uniforms=Le.uniforms;const Be=J.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(Be.clippingPlanes=de.uniform),ul(w,Le),J.needsLights=Hh(w),J.lightsStateVersion=Se,J.needsLights&&(Be.ambientLightColor.value=G.state.ambient,Be.lightProbe.value=G.state.probe,Be.directionalLights.value=G.state.directional,Be.directionalLightShadows.value=G.state.directionalShadow,Be.spotLights.value=G.state.spot,Be.spotLightShadows.value=G.state.spotShadow,Be.rectAreaLights.value=G.state.rectArea,Be.ltc_1.value=G.state.rectAreaLTC1,Be.ltc_2.value=G.state.rectAreaLTC2,Be.pointLights.value=G.state.point,Be.pointLightShadows.value=G.state.pointShadow,Be.hemisphereLights.value=G.state.hemi,Be.directionalShadowMap.value=G.state.directionalShadowMap,Be.directionalShadowMatrix.value=G.state.directionalShadowMatrix,Be.spotShadowMap.value=G.state.spotShadowMap,Be.spotLightMatrix.value=G.state.spotLightMatrix,Be.spotLightMap.value=G.state.spotLightMap,Be.pointShadowMap.value=G.state.pointShadowMap,Be.pointShadowMatrix.value=G.state.pointShadowMatrix),J.currentProgram=Ve,J.uniformsList=null,Ve}function hl(w){if(w.uniformsList===null){const H=w.currentProgram.getUniforms();w.uniformsList=Dr.seqWithValue(H.seq,w.uniforms)}return w.uniformsList}function ul(w,H){const $=X.get(w);$.outputColorSpace=H.outputColorSpace,$.batching=H.batching,$.batchingColor=H.batchingColor,$.instancing=H.instancing,$.instancingColor=H.instancingColor,$.instancingMorph=H.instancingMorph,$.skinning=H.skinning,$.morphTargets=H.morphTargets,$.morphNormals=H.morphNormals,$.morphColors=H.morphColors,$.morphTargetsCount=H.morphTargetsCount,$.numClippingPlanes=H.numClippingPlanes,$.numIntersection=H.numClipIntersection,$.vertexAlphas=H.vertexAlphas,$.vertexTangents=H.vertexTangents,$.toneMapping=H.toneMapping}function zh(w,H,$,J,G){H.isScene!==!0&&(H=be),W.resetTextureUnits();const pe=H.fog,Se=J.isMeshStandardMaterial?H.environment:null,Le=L===null?v.outputColorSpace:L.isXRRenderTarget===!0?L.texture.colorSpace:os,Ce=(J.isMeshStandardMaterial?ve:ge).get(J.envMap||Se),Ge=J.vertexColors===!0&&!!$.attributes.color&&$.attributes.color.itemSize===4,Ve=!!$.attributes.tangent&&(!!J.normalMap||J.anisotropy>0),Be=!!$.morphAttributes.position,rt=!!$.morphAttributes.normal,mt=!!$.morphAttributes.color;let Tt=ti;J.toneMapped&&(L===null||L.isXRRenderTarget===!0)&&(Tt=v.toneMapping);const Mt=$.morphAttributes.position||$.morphAttributes.normal||$.morphAttributes.color,vt=Mt!==void 0?Mt.length:0,ke=X.get(J),Et=d.state.lights;if($e===!0&&(K===!0||w!==M)){const Ht=w===M&&J.id===y;de.setState(J,w,Ht)}let ht=!1;J.version===ke.__version?(ke.needsLights&&ke.lightsStateVersion!==Et.state.version||ke.outputColorSpace!==Le||G.isBatchedMesh&&ke.batching===!1||!G.isBatchedMesh&&ke.batching===!0||G.isBatchedMesh&&ke.batchingColor===!0&&G.colorTexture===null||G.isBatchedMesh&&ke.batchingColor===!1&&G.colorTexture!==null||G.isInstancedMesh&&ke.instancing===!1||!G.isInstancedMesh&&ke.instancing===!0||G.isSkinnedMesh&&ke.skinning===!1||!G.isSkinnedMesh&&ke.skinning===!0||G.isInstancedMesh&&ke.instancingColor===!0&&G.instanceColor===null||G.isInstancedMesh&&ke.instancingColor===!1&&G.instanceColor!==null||G.isInstancedMesh&&ke.instancingMorph===!0&&G.morphTexture===null||G.isInstancedMesh&&ke.instancingMorph===!1&&G.morphTexture!==null||ke.envMap!==Ce||J.fog===!0&&ke.fog!==pe||ke.numClippingPlanes!==void 0&&(ke.numClippingPlanes!==de.numPlanes||ke.numIntersection!==de.numIntersection)||ke.vertexAlphas!==Ge||ke.vertexTangents!==Ve||ke.morphTargets!==Be||ke.morphNormals!==rt||ke.morphColors!==mt||ke.toneMapping!==Tt||ke.morphTargetsCount!==vt)&&(ht=!0):(ht=!0,ke.__version=J.version);let Kt=ke.currentProgram;ht===!0&&(Kt=Xs(J,H,G));let Li=!1,jt=!1,ds=!1;const bt=Kt.getUniforms(),an=ke.uniforms;if(j.useProgram(Kt.program)&&(Li=!0,jt=!0,ds=!0),J.id!==y&&(y=J.id,jt=!0),Li||M!==w){j.buffers.depth.getReversed()&&w.reversedDepth!==!0&&(w._reversedDepth=!0,w.updateProjectionMatrix()),bt.setValue(U,"projectionMatrix",w.projectionMatrix),bt.setValue(U,"viewMatrix",w.matrixWorldInverse);const $t=bt.map.cameraPosition;$t!==void 0&&$t.setValue(U,Ee.setFromMatrixPosition(w.matrixWorld)),ee.logarithmicDepthBuffer&&bt.setValue(U,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(J.isMeshPhongMaterial||J.isMeshToonMaterial||J.isMeshLambertMaterial||J.isMeshBasicMaterial||J.isMeshStandardMaterial||J.isShaderMaterial)&&bt.setValue(U,"isOrthographic",w.isOrthographicCamera===!0),M!==w&&(M=w,jt=!0,ds=!0)}if(G.isSkinnedMesh){bt.setOptional(U,G,"bindMatrix"),bt.setOptional(U,G,"bindMatrixInverse");const Ht=G.skeleton;Ht&&(Ht.boneTexture===null&&Ht.computeBoneTexture(),bt.setValue(U,"boneTexture",Ht.boneTexture,W))}G.isBatchedMesh&&(bt.setOptional(U,G,"batchingTexture"),bt.setValue(U,"batchingTexture",G._matricesTexture,W),bt.setOptional(U,G,"batchingIdTexture"),bt.setValue(U,"batchingIdTexture",G._indirectTexture,W),bt.setOptional(U,G,"batchingColorTexture"),G._colorsTexture!==null&&bt.setValue(U,"batchingColorTexture",G._colorsTexture,W));const ln=$.morphAttributes;if((ln.position!==void 0||ln.normal!==void 0||ln.color!==void 0)&&he.update(G,$,Kt),(jt||ke.receiveShadow!==G.receiveShadow)&&(ke.receiveShadow=G.receiveShadow,bt.setValue(U,"receiveShadow",G.receiveShadow)),J.isMeshGouraudMaterial&&J.envMap!==null&&(an.envMap.value=Ce,an.flipEnvMap.value=Ce.isCubeTexture&&Ce.isRenderTargetTexture===!1?-1:1),J.isMeshStandardMaterial&&J.envMap===null&&H.environment!==null&&(an.envMapIntensity.value=H.environmentIntensity),jt&&(bt.setValue(U,"toneMappingExposure",v.toneMappingExposure),ke.needsLights&&kh(an,ds),pe&&J.fog===!0&&te.refreshFogUniforms(an,pe),te.refreshMaterialUniforms(an,J,k,q,d.state.transmissionRenderTarget[w.id]),Dr.upload(U,hl(ke),an,W)),J.isShaderMaterial&&J.uniformsNeedUpdate===!0&&(Dr.upload(U,hl(ke),an,W),J.uniformsNeedUpdate=!1),J.isSpriteMaterial&&bt.setValue(U,"center",G.center),bt.setValue(U,"modelViewMatrix",G.modelViewMatrix),bt.setValue(U,"normalMatrix",G.normalMatrix),bt.setValue(U,"modelMatrix",G.matrixWorld),J.isShaderMaterial||J.isRawShaderMaterial){const Ht=J.uniformsGroups;for(let $t=0,$r=Ht.length;$t<$r;$t++){const li=Ht[$t];qe.update(li,Kt),qe.bind(li,Kt)}}return Kt}function kh(w,H){w.ambientLightColor.needsUpdate=H,w.lightProbe.needsUpdate=H,w.directionalLights.needsUpdate=H,w.directionalLightShadows.needsUpdate=H,w.pointLights.needsUpdate=H,w.pointLightShadows.needsUpdate=H,w.spotLights.needsUpdate=H,w.spotLightShadows.needsUpdate=H,w.rectAreaLights.needsUpdate=H,w.hemisphereLights.needsUpdate=H}function Hh(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return P},this.getActiveMipmapLevel=function(){return A},this.getRenderTarget=function(){return L},this.setRenderTargetTextures=function(w,H,$){const J=X.get(w);J.__autoAllocateDepthBuffer=w.resolveDepthBuffer===!1,J.__autoAllocateDepthBuffer===!1&&(J.__useRenderToTexture=!1),X.get(w.texture).__webglTexture=H,X.get(w.depthTexture).__webglTexture=J.__autoAllocateDepthBuffer?void 0:$,J.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(w,H){const $=X.get(w);$.__webglFramebuffer=H,$.__useDefaultFramebuffer=H===void 0};const Gh=U.createFramebuffer();this.setRenderTarget=function(w,H=0,$=0){L=w,P=H,A=$;let J=!0,G=null,pe=!1,Se=!1;if(w){const Ce=X.get(w);if(Ce.__useDefaultFramebuffer!==void 0)j.bindFramebuffer(U.FRAMEBUFFER,null),J=!1;else if(Ce.__webglFramebuffer===void 0)W.setupRenderTarget(w);else if(Ce.__hasExternalTextures)W.rebindTextures(w,X.get(w.texture).__webglTexture,X.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){const Be=w.depthTexture;if(Ce.__boundDepthTexture!==Be){if(Be!==null&&X.has(Be)&&(w.width!==Be.image.width||w.height!==Be.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");W.setupDepthRenderbuffer(w)}}const Ge=w.texture;(Ge.isData3DTexture||Ge.isDataArrayTexture||Ge.isCompressedArrayTexture)&&(Se=!0);const Ve=X.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(Ve[H])?G=Ve[H][$]:G=Ve[H],pe=!0):w.samples>0&&W.useMultisampledRTT(w)===!1?G=X.get(w).__webglMultisampledFramebuffer:Array.isArray(Ve)?G=Ve[$]:G=Ve,b.copy(w.viewport),R.copy(w.scissor),I=w.scissorTest}else b.copy(me).multiplyScalar(k).floor(),R.copy(Fe).multiplyScalar(k).floor(),I=Ye;if($!==0&&(G=Gh),j.bindFramebuffer(U.FRAMEBUFFER,G)&&J&&j.drawBuffers(w,G),j.viewport(b),j.scissor(R),j.setScissorTest(I),pe){const Ce=X.get(w.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_CUBE_MAP_POSITIVE_X+H,Ce.__webglTexture,$)}else if(Se){const Ce=H;for(let Ge=0;Ge<w.textures.length;Ge++){const Ve=X.get(w.textures[Ge]);U.framebufferTextureLayer(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0+Ge,Ve.__webglTexture,$,Ce)}}else if(w!==null&&$!==0){const Ce=X.get(w.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,Ce.__webglTexture,$)}y=-1},this.readRenderTargetPixels=function(w,H,$,J,G,pe,Se,Le=0){if(!(w&&w.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ce=X.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&Se!==void 0&&(Ce=Ce[Se]),Ce){j.bindFramebuffer(U.FRAMEBUFFER,Ce);try{const Ge=w.textures[Le],Ve=Ge.format,Be=Ge.type;if(!ee.textureFormatReadable(Ve)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!ee.textureTypeReadable(Be)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}H>=0&&H<=w.width-J&&$>=0&&$<=w.height-G&&(w.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+Le),U.readPixels(H,$,J,G,Pe.convert(Ve),Pe.convert(Be),pe))}finally{const Ge=L!==null?X.get(L).__webglFramebuffer:null;j.bindFramebuffer(U.FRAMEBUFFER,Ge)}}},this.readRenderTargetPixelsAsync=async function(w,H,$,J,G,pe,Se,Le=0){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ce=X.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&Se!==void 0&&(Ce=Ce[Se]),Ce)if(H>=0&&H<=w.width-J&&$>=0&&$<=w.height-G){j.bindFramebuffer(U.FRAMEBUFFER,Ce);const Ge=w.textures[Le],Ve=Ge.format,Be=Ge.type;if(!ee.textureFormatReadable(Ve))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!ee.textureTypeReadable(Be))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const rt=U.createBuffer();U.bindBuffer(U.PIXEL_PACK_BUFFER,rt),U.bufferData(U.PIXEL_PACK_BUFFER,pe.byteLength,U.STREAM_READ),w.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+Le),U.readPixels(H,$,J,G,Pe.convert(Ve),Pe.convert(Be),0);const mt=L!==null?X.get(L).__webglFramebuffer:null;j.bindFramebuffer(U.FRAMEBUFFER,mt);const Tt=U.fenceSync(U.SYNC_GPU_COMMANDS_COMPLETE,0);return U.flush(),await rf(U,Tt,4),U.bindBuffer(U.PIXEL_PACK_BUFFER,rt),U.getBufferSubData(U.PIXEL_PACK_BUFFER,0,pe),U.deleteBuffer(rt),U.deleteSync(Tt),pe}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(w,H=null,$=0){const J=Math.pow(2,-$),G=Math.floor(w.image.width*J),pe=Math.floor(w.image.height*J),Se=H!==null?H.x:0,Le=H!==null?H.y:0;W.setTexture2D(w,0),U.copyTexSubImage2D(U.TEXTURE_2D,$,0,0,Se,Le,G,pe),j.unbindTexture()};const Vh=U.createFramebuffer(),Wh=U.createFramebuffer();this.copyTextureToTexture=function(w,H,$=null,J=null,G=0,pe=null){pe===null&&(G!==0?(zs("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),pe=G,G=0):pe=0);let Se,Le,Ce,Ge,Ve,Be,rt,mt,Tt;const Mt=w.isCompressedTexture?w.mipmaps[pe]:w.image;if($!==null)Se=$.max.x-$.min.x,Le=$.max.y-$.min.y,Ce=$.isBox3?$.max.z-$.min.z:1,Ge=$.min.x,Ve=$.min.y,Be=$.isBox3?$.min.z:0;else{const ln=Math.pow(2,-G);Se=Math.floor(Mt.width*ln),Le=Math.floor(Mt.height*ln),w.isDataArrayTexture?Ce=Mt.depth:w.isData3DTexture?Ce=Math.floor(Mt.depth*ln):Ce=1,Ge=0,Ve=0,Be=0}J!==null?(rt=J.x,mt=J.y,Tt=J.z):(rt=0,mt=0,Tt=0);const vt=Pe.convert(H.format),ke=Pe.convert(H.type);let Et;H.isData3DTexture?(W.setTexture3D(H,0),Et=U.TEXTURE_3D):H.isDataArrayTexture||H.isCompressedArrayTexture?(W.setTexture2DArray(H,0),Et=U.TEXTURE_2D_ARRAY):(W.setTexture2D(H,0),Et=U.TEXTURE_2D),U.pixelStorei(U.UNPACK_FLIP_Y_WEBGL,H.flipY),U.pixelStorei(U.UNPACK_PREMULTIPLY_ALPHA_WEBGL,H.premultiplyAlpha),U.pixelStorei(U.UNPACK_ALIGNMENT,H.unpackAlignment);const ht=U.getParameter(U.UNPACK_ROW_LENGTH),Kt=U.getParameter(U.UNPACK_IMAGE_HEIGHT),Li=U.getParameter(U.UNPACK_SKIP_PIXELS),jt=U.getParameter(U.UNPACK_SKIP_ROWS),ds=U.getParameter(U.UNPACK_SKIP_IMAGES);U.pixelStorei(U.UNPACK_ROW_LENGTH,Mt.width),U.pixelStorei(U.UNPACK_IMAGE_HEIGHT,Mt.height),U.pixelStorei(U.UNPACK_SKIP_PIXELS,Ge),U.pixelStorei(U.UNPACK_SKIP_ROWS,Ve),U.pixelStorei(U.UNPACK_SKIP_IMAGES,Be);const bt=w.isDataArrayTexture||w.isData3DTexture,an=H.isDataArrayTexture||H.isData3DTexture;if(w.isDepthTexture){const ln=X.get(w),Ht=X.get(H),$t=X.get(ln.__renderTarget),$r=X.get(Ht.__renderTarget);j.bindFramebuffer(U.READ_FRAMEBUFFER,$t.__webglFramebuffer),j.bindFramebuffer(U.DRAW_FRAMEBUFFER,$r.__webglFramebuffer);for(let li=0;li<Ce;li++)bt&&(U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,X.get(w).__webglTexture,G,Be+li),U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,X.get(H).__webglTexture,pe,Tt+li)),U.blitFramebuffer(Ge,Ve,Se,Le,rt,mt,Se,Le,U.DEPTH_BUFFER_BIT,U.NEAREST);j.bindFramebuffer(U.READ_FRAMEBUFFER,null),j.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else if(G!==0||w.isRenderTargetTexture||X.has(w)){const ln=X.get(w),Ht=X.get(H);j.bindFramebuffer(U.READ_FRAMEBUFFER,Vh),j.bindFramebuffer(U.DRAW_FRAMEBUFFER,Wh);for(let $t=0;$t<Ce;$t++)bt?U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,ln.__webglTexture,G,Be+$t):U.framebufferTexture2D(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,ln.__webglTexture,G),an?U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Ht.__webglTexture,pe,Tt+$t):U.framebufferTexture2D(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,Ht.__webglTexture,pe),G!==0?U.blitFramebuffer(Ge,Ve,Se,Le,rt,mt,Se,Le,U.COLOR_BUFFER_BIT,U.NEAREST):an?U.copyTexSubImage3D(Et,pe,rt,mt,Tt+$t,Ge,Ve,Se,Le):U.copyTexSubImage2D(Et,pe,rt,mt,Ge,Ve,Se,Le);j.bindFramebuffer(U.READ_FRAMEBUFFER,null),j.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else an?w.isDataTexture||w.isData3DTexture?U.texSubImage3D(Et,pe,rt,mt,Tt,Se,Le,Ce,vt,ke,Mt.data):H.isCompressedArrayTexture?U.compressedTexSubImage3D(Et,pe,rt,mt,Tt,Se,Le,Ce,vt,Mt.data):U.texSubImage3D(Et,pe,rt,mt,Tt,Se,Le,Ce,vt,ke,Mt):w.isDataTexture?U.texSubImage2D(U.TEXTURE_2D,pe,rt,mt,Se,Le,vt,ke,Mt.data):w.isCompressedTexture?U.compressedTexSubImage2D(U.TEXTURE_2D,pe,rt,mt,Mt.width,Mt.height,vt,Mt.data):U.texSubImage2D(U.TEXTURE_2D,pe,rt,mt,Se,Le,vt,ke,Mt);U.pixelStorei(U.UNPACK_ROW_LENGTH,ht),U.pixelStorei(U.UNPACK_IMAGE_HEIGHT,Kt),U.pixelStorei(U.UNPACK_SKIP_PIXELS,Li),U.pixelStorei(U.UNPACK_SKIP_ROWS,jt),U.pixelStorei(U.UNPACK_SKIP_IMAGES,ds),pe===0&&H.generateMipmaps&&U.generateMipmap(Et),j.unbindTexture()},this.initRenderTarget=function(w){X.get(w).__webglFramebuffer===void 0&&W.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?W.setTextureCube(w,0):w.isData3DTexture?W.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?W.setTexture2DArray(w,0):W.setTexture2D(w,0),j.unbindTexture()},this.resetState=function(){P=0,A=0,L=null,j.reset(),xe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Cn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=ut._getDrawingBufferColorSpace(e),t.unpackColorSpace=ut._getUnpackColorSpace()}}function _n(i,e=!1){const t=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),r={},o={},a=i[0].morphTargetsRelative,c=new At;let l=0;for(let h=0;h<i.length;++h){const u=i[h];let f=0;if(t!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const p in u.attributes){if(!n.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+p+'" attribute exists among all geometries, or in none of them.'),null;r[p]===void 0&&(r[p]=[]),r[p].push(u.attributes[p]),f++}if(f!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(a!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const p in u.morphAttributes){if(!s.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;o[p]===void 0&&(o[p]=[]),o[p].push(u.morphAttributes[p])}if(e){let p;if(t)p=u.index.count;else if(u.attributes.position!==void 0)p=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;c.addGroup(l,p,h),l+=p}}if(t){let h=0;const u=[];for(let f=0;f<i.length;++f){const p=i[f].index;for(let g=0;g<p.count;++g)u.push(p.getX(g)+h);h+=i[f].attributes.position.count}c.setIndex(u)}for(const h in r){const u=Uc(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;c.setAttribute(h,u)}for(const h in o){const u=o[h][0].length;if(u===0)break;c.morphAttributes=c.morphAttributes||{},c.morphAttributes[h]=[];for(let f=0;f<u;++f){const p=[];for(let x=0;x<o[h].length;++x)p.push(o[h][x][f]);const g=Uc(p);if(!g)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;c.morphAttributes[h].push(g)}}return c}function Uc(i){let e,t,n,s=-1,r=0;for(let l=0;l<i.length;++l){const h=i[l];if(e===void 0&&(e=h.array.constructor),e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=h.itemSize),t!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=h.gpuType),s!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*t}const o=new e(r),a=new Yt(o,t,n);let c=0;for(let l=0;l<i.length;++l){const h=i[l];if(h.isInterleavedBufferAttribute){const u=c/t;for(let f=0,p=h.count;f<p;f++)for(let g=0;g<t;g++){const x=h.getComponent(f,g);a.setComponent(f+u,g,x)}}else o.set(h.array,c);c+=h.count*t}return s!==void 0&&(a.gpuType=s),a}const ws=new D;function hn(i,e,t,n,s,r){const o=2*Math.PI*s/4,a=Math.max(r-2*s,0),c=Math.PI/4;ws.copy(e),ws[n]=0,ws.normalize();const l=.5*o/(o+a),h=1-ws.angleTo(i)/c;return Math.sign(ws[t])===1?h*l:a/(o+a)+l+l*(1-h)}class sl extends oi{constructor(e=1,t=1,n=1,s=2,r=.1){const o=s*2+1;if(r=Math.min(e/2,t/2,n/2,r),super(1,1,1,o,o,o),this.type="RoundedBoxGeometry",this.parameters={width:e,height:t,depth:n,segments:s,radius:r},o===1)return;const a=this.toNonIndexed();this.index=null,this.attributes.position=a.attributes.position,this.attributes.normal=a.attributes.normal,this.attributes.uv=a.attributes.uv;const c=new D,l=new D,h=new D(e,t,n).divideScalar(2).subScalar(r),u=this.attributes.position.array,f=this.attributes.normal.array,p=this.attributes.uv.array,g=u.length/6,x=new D,m=.5/o;for(let d=0,_=0;d<u.length;d+=3,_+=2)switch(c.fromArray(u,d),l.copy(c),l.x-=Math.sign(l.x)*m,l.y-=Math.sign(l.y)*m,l.z-=Math.sign(l.z)*m,l.normalize(),u[d+0]=h.x*Math.sign(c.x)+l.x*r,u[d+1]=h.y*Math.sign(c.y)+l.y*r,u[d+2]=h.z*Math.sign(c.z)+l.z*r,f[d+0]=l.x,f[d+1]=l.y,f[d+2]=l.z,Math.floor(d/g)){case 0:x.set(1,0,0),p[_+0]=hn(x,l,"z","y",r,n),p[_+1]=1-hn(x,l,"y","z",r,t);break;case 1:x.set(-1,0,0),p[_+0]=1-hn(x,l,"z","y",r,n),p[_+1]=1-hn(x,l,"y","z",r,t);break;case 2:x.set(0,1,0),p[_+0]=1-hn(x,l,"x","z",r,e),p[_+1]=hn(x,l,"z","x",r,n);break;case 3:x.set(0,-1,0),p[_+0]=1-hn(x,l,"x","z",r,e),p[_+1]=1-hn(x,l,"z","x",r,n);break;case 4:x.set(0,0,1),p[_+0]=1-hn(x,l,"x","y",r,e),p[_+1]=1-hn(x,l,"y","x",r,t);break;case 5:x.set(0,0,-1),p[_+0]=hn(x,l,"x","y",r,e),p[_+1]=1-hn(x,l,"y","x",r,t);break}}static fromJSON(e){return new sl(e.width,e.height,e.depth,e.segments,e.radius)}}const Ot=(i,e,t=0)=>new D(i,t,-e);function Ct(i,e,t){const n=document.createElement("canvas");n.width=i,n.height=e,t(n.getContext("2d"));const s=new _h(n);return s.wrapS=s.wrapT=Us,s.anisotropy=4,s.colorSpace=tn,s}function rl(i,e,t,n=2.2){const s=document.createElement("canvas");s.width=i,s.height=e;const r=s.getContext("2d");t(r);const o=r.getImageData(0,0,i,e).data,a=r.createImageData(i,e),c=(h,u)=>o[((u+e)%e*i+(h+i)%i)*4]/255;for(let h=0;h<e;h++)for(let u=0;u<i;u++){const f=(c(u-1,h)-c(u+1,h))*n,p=(c(u,h-1)-c(u,h+1))*n,g=1/Math.hypot(f,p,1),x=(h*i+u)*4;a.data[x]=(f*g*.5+.5)*255,a.data[x+1]=(p*g*.5+.5)*255,a.data[x+2]=g*255,a.data[x+3]=255}r.putImageData(a,0,0);const l=new _h(s);return l.wrapS=l.wrapT=Us,l.anisotropy=4,l}function Nc(){let i=1234567;const e=()=>(i=i*16807%2147483647,i/2147483647),t=[];for(let c=0;c<5200;c++)t.push({kind:0,x:e()*512,y:e()*512,r:.8+e()*1.8,a:e()});for(let c=0;c<9;c++)t.push({kind:1,x:e()*512,y:e()*512,r:34+e()*80,a:e()});for(let c=0;c<7;c++)t.push({kind:2,x:e()*512,y:e()*512,r:40+e()*90,a:e()});for(let c=0;c<3;c++)t.push({kind:3,x:60+e()*390,y:e()*512,r:17,a:e()});const n=[];for(let c=0;c<8;c++){const l=[e()*512,e()*512];for(let h=0;h<6;h++)l.push(l[l.length-2]+(e()-.5)*90,l[l.length-1]+e()*60);n.push(l)}const s=[.2,.37,.63,.8],r=Ct(512,512,c=>{c.fillStyle="#262b33",c.fillRect(0,0,512,512);for(const l of s){const h=c.createLinearGradient((l-.055)*512,0,(l+.055)*512,0);h.addColorStop(0,"rgba(0,0,0,0)"),h.addColorStop(.5,"rgba(8,10,14,0.42)"),h.addColorStop(1,"rgba(0,0,0,0)"),c.fillStyle=h,c.fillRect((l-.055)*512,0,.11*512,512)}for(const l of t){if(l.kind===0&&(c.fillStyle=`rgba(${150+l.a*80},${155+l.a*80},${170+l.a*70},${.05+l.a*.13})`,c.fillRect(l.x,l.y,l.r,l.r)),l.kind===1&&(c.fillStyle=`rgba(10,12,16,${.16+l.a*.2})`,c.fillRect(l.x-l.r/2,l.y-l.r/3,l.r,l.r*.66),c.strokeStyle="rgba(0,0,0,0.5)",c.lineWidth=3,c.strokeRect(l.x-l.r/2,l.y-l.r/3,l.r,l.r*.66)),l.kind===2){const h=c.createRadialGradient(l.x,l.y,2,l.x,l.y,l.r);h.addColorStop(0,"rgba(120,160,220,0.34)"),h.addColorStop(.7,"rgba(90,120,180,0.16)"),h.addColorStop(1,"rgba(90,120,180,0)"),c.fillStyle=h,c.beginPath(),c.ellipse(l.x,l.y,l.r,l.r*.55,l.a*3,0,7),c.fill()}if(l.kind===3){c.fillStyle="#171b20",c.beginPath(),c.arc(l.x,l.y,l.r,0,7),c.fill(),c.strokeStyle="rgba(190,200,215,0.5)",c.lineWidth=3,c.beginPath(),c.arc(l.x,l.y,l.r-3,0,7),c.stroke(),c.strokeStyle="rgba(0,0,0,0.7)";for(let h=-2;h<=2;h++)c.beginPath(),c.moveTo(l.x-l.r+4,l.y+h*6),c.lineTo(l.x+l.r-4,l.y+h*6),c.stroke()}}c.strokeStyle="rgba(5,6,8,0.65)",c.lineWidth=2.4;for(const l of n){c.beginPath(),c.moveTo(l[0],l[1]);for(let h=2;h<l.length;h+=2)c.lineTo(l[h],l[h+1]);c.stroke()}}),o=Ct(512,512,c=>{c.fillStyle="#8a8a8a",c.fillRect(0,0,512,512);for(const l of s){const h=c.createLinearGradient((l-.06)*512,0,(l+.06)*512,0);h.addColorStop(0,"rgba(20,20,20,0)"),h.addColorStop(.5,"rgba(18,18,18,0.95)"),h.addColorStop(1,"rgba(20,20,20,0)"),c.fillStyle=h,c.fillRect((l-.06)*512,0,.12*512,512)}for(const l of t){if(l.kind===2){const h=c.createRadialGradient(l.x,l.y,2,l.x,l.y,l.r);h.addColorStop(0,"rgba(5,5,5,0.98)"),h.addColorStop(1,"rgba(5,5,5,0)"),c.fillStyle=h,c.beginPath(),c.ellipse(l.x,l.y,l.r,l.r*.55,l.a*3,0,7),c.fill()}l.kind===1&&(c.fillStyle="rgba(190,190,190,0.5)",c.fillRect(l.x-l.r/2,l.y-l.r/3,l.r,l.r*.66)),l.kind===0&&l.a>.7&&(c.fillStyle="rgba(210,210,210,0.35)",c.fillRect(l.x,l.y,l.r,l.r))}});o.colorSpace=vn;const a=rl(512,512,c=>{c.fillStyle="#808080",c.fillRect(0,0,512,512);for(const l of t){if(l.kind===0){const h=90+Math.floor(l.a*90);c.fillStyle=`rgb(${h},${h},${h})`,c.fillRect(l.x,l.y,l.r,l.r)}l.kind===3&&(c.fillStyle="#3a3a3a",c.beginPath(),c.arc(l.x,l.y,l.r,0,7),c.fill(),c.strokeStyle="#c8c8c8",c.lineWidth=4,c.beginPath(),c.arc(l.x,l.y,l.r-2,0,7),c.stroke()),l.kind===1&&(c.strokeStyle="#404040",c.lineWidth=4,c.strokeRect(l.x-l.r/2,l.y-l.r/3,l.r,l.r*.66))}c.strokeStyle="#2c2c2c",c.lineWidth=3;for(const l of n){c.beginPath(),c.moveTo(l[0],l[1]);for(let h=2;h<l.length;h+=2)c.lineTo(l[h],l[h+1]);c.stroke()}},1.6);return{map:r,roughnessMap:o,normalMap:a}}function h1(){let i=987654;const e=()=>(i=i*16807%2147483647,i/2147483647),t=Array.from({length:4200},()=>[e()*512,e()*512,e()]),n=Array.from({length:12},()=>[e()*512,e()*512,30+e()*90]),s=(c,l,h)=>{c.strokeStyle=l,c.lineWidth=h;for(let u=0;u<=4;u++)c.beginPath(),c.moveTo(u*128,0),c.lineTo(u*128,512),c.stroke(),c.beginPath(),c.moveTo(0,u*128),c.lineTo(512,u*128),c.stroke()},r=Ct(512,512,c=>{c.fillStyle="#565d66",c.fillRect(0,0,512,512);for(const[l,h,u]of t)c.fillStyle=`rgba(${u>.5?"220,225,235":"10,12,16"},${.05+u*.1})`,c.fillRect(l,h,2,2);for(const[l,h,u]of n){const f=c.createRadialGradient(l,h,2,l,h,u);f.addColorStop(0,"rgba(18,20,24,0.34)"),f.addColorStop(1,"rgba(18,20,24,0)"),c.fillStyle=f,c.fillRect(l-u,h-u,u*2,u*2)}s(c,"rgba(12,14,18,0.75)",5),s(c,"rgba(255,255,255,0.1)",1.5)}),o=Ct(512,512,c=>{c.fillStyle="#b4b4b4",c.fillRect(0,0,512,512);for(const[l,h,u]of n){const f=c.createRadialGradient(l,h,2,l,h,u);f.addColorStop(0,"rgba(40,40,40,0.8)"),f.addColorStop(1,"rgba(40,40,40,0)"),c.fillStyle=f,c.fillRect(l-u,h-u,u*2,u*2)}});o.colorSpace=vn;const a=rl(512,512,c=>{c.fillStyle="#8c8c8c",c.fillRect(0,0,512,512);for(const[l,h,u]of t){const f=100+Math.floor(u*70);c.fillStyle=`rgb(${f},${f},${f})`,c.fillRect(l,h,2,2)}s(c,"#2a2a2a",6)},1.8);for(const c of[r,o,a])c.repeat.set(2.4,2.4);return{map:r,roughnessMap:o,normalMap:a}}const Uh=i=>{let e=i>>>0;return()=>{e|=0,e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}},u1=(i,e,t,n,s="stone")=>{const r=Uh(e),o=["#ffd98c","#ffb36b","#ffe9b0","#f7c873"],a=["#cfe6ff","#a8d4f0","#e6f2ff"],c=["#0d1420","#14202f","#1a2739","#101a28","#232f42"],l=[],h=[];for(let d=6;d<500;){const _=s==="glass"?58+r()*62:40+r()*54;h.push({x:d,w:_}),d+=_+9+r()*16}const u=[];for(let d=8;d<500;){const _=s==="glass"?52+r()*40:44+r()*38;u.push({y:d,h:_}),d+=_+10+r()*18}for(const d of u){const _=r();for(const E of h){if(r()<(s==="glass"?.04:.16))continue;const v=r()<t*(.2+_*1.05)?r()<.72?o[Math.floor(r()*o.length)]:a[Math.floor(r()*a.length)]:null;l.push({x:E.x,y:d.y,w:E.w-6,h:d.h-7,lit:v,a:.45+r()*.55,blind:r()<.4?r()*.8:0})}}const f=d=>{if(d.fillStyle=i,d.fillRect(0,0,512,512),s==="brick"){for(let _=0;_<512;_+=11){d.fillStyle="rgba(0,0,0,0.28)",d.fillRect(0,_,512,2);for(let E=_/11%2*22;E<512;E+=44)d.fillRect(E,_,2,11)}for(let _=0;_<900;_++)d.fillStyle=`rgba(${r()>.5?"255,190,150":"30,10,5"},${r()*.12})`,d.fillRect(r()*512,r()*512,20+r()*22,8)}if(s==="glass"){const _=d.createLinearGradient(0,0,512,512);_.addColorStop(0,"rgba(140,190,240,0.34)"),_.addColorStop(.45,"rgba(20,40,70,0.12)"),_.addColorStop(.72,"rgba(255,170,100,0.2)"),_.addColorStop(1,"rgba(10,20,40,0.3)"),d.fillStyle=_,d.fillRect(0,0,512,512)}if(s==="stone"){d.strokeStyle="rgba(0,0,0,0.2)",d.lineWidth=2;for(let _=0;_<512;_+=64)d.beginPath(),d.moveTo(0,_),d.lineTo(512,_),d.stroke();for(let _=0;_<512;_+=96)d.beginPath(),d.moveTo(_,0),d.lineTo(_,512),d.stroke()}for(let _=0;_<2600;_++)d.fillStyle=`rgba(${r()>.5?"255,255,255":"0,0,0"},${r()*.05})`,d.fillRect(r()*512,r()*512,3+r()*22,2+r()*8);for(const _ of u)d.fillStyle="rgba(0,0,0,0.34)",d.fillRect(0,_.y+_.h-4,512,4),d.fillStyle="rgba(255,255,255,0.07)",d.fillRect(0,_.y-3,512,2);for(const _ of h)r()<.5&&(d.fillStyle="rgba(0,0,0,0.26)",d.fillRect(_.x+_.w-2,0,4,512))},p=Ct(512,512,d=>{f(d);for(const _ of l){if(d.globalAlpha=1,d.fillStyle=_.lit??c[Math.floor(r()*c.length)],_.lit&&(d.globalAlpha=_.a),d.fillRect(_.x,_.y,_.w,_.h),d.globalAlpha=1,_.blind>0&&(d.fillStyle="rgba(8,12,20,0.72)",d.fillRect(_.x,_.y,_.w,_.h*_.blind)),d.fillStyle="rgba(0,0,0,0.55)",d.fillRect(_.x,_.y,_.w,4),d.fillRect(_.x,_.y,3,_.h),d.fillStyle="rgba(255,255,255,0.2)",d.fillRect(_.x,_.y+_.h-2,_.w,2),s!=="glass"&&_.a>.82){d.fillStyle="#9aa2ac",d.fillRect(_.x+_.w*.55,_.y+_.h-13,_.w*.38,12),d.fillStyle="rgba(0,0,0,0.45)";for(let E=0;E<3;E++)d.fillRect(_.x+_.w*.58,_.y+_.h-10+E*4,_.w*.32,2)}_.w>42&&(d.fillStyle="rgba(0,0,0,0.4)",d.fillRect(_.x+_.w/2-1,_.y,3,_.h))}}),g=Ct(512,512,d=>{d.fillStyle="#000",d.fillRect(0,0,512,512);for(const _ of l)_.lit&&(d.fillStyle=_.lit,d.globalAlpha=_.a,d.fillRect(_.x,_.y+_.h*_.blind,_.w,_.h*(1-_.blind)));d.globalAlpha=1}),x=rl(512,512,d=>{d.fillStyle="#b0b0b0",d.fillRect(0,0,512,512);for(const _ of u)d.fillStyle="#6a6a6a",d.fillRect(0,_.y+_.h-4,512,5);for(const _ of l)d.fillStyle="#383838",d.fillRect(_.x,_.y,_.w,_.h),d.fillStyle="#d8d8d8",d.fillRect(_.x,_.y+_.h-3,_.w,3);if(s==="brick")for(let _=0;_<512;_+=11)d.fillStyle="#707070",d.fillRect(0,_,512,2)},2.4),m=Ct(512,512,d=>{d.fillStyle=s==="glass"?"#4a4a4a":"#c2c2c2",d.fillRect(0,0,512,512);for(const _ of l)d.fillStyle="#161616",d.fillRect(_.x,_.y,_.w,_.h);for(let _=0;_<500;_++)d.fillStyle=`rgba(${r()>.5?230:90},${r()>.5?230:90},90,0.16)`,d.fillRect(r()*512,r()*512,14+r()*30,8+r()*18)});m.colorSpace=vn;for(const d of[p,g,x,m])d.repeat.set(n,n);return new Xe({map:p,emissiveMap:g,normalMap:x,roughnessMap:m,normalScale:new fe(.85,.85),emissive:16777215,emissiveIntensity:.7,roughness:1,metalness:s==="glass"?.55:.08,envMapIntensity:s==="glass"?1.35:.8})},Ki=(i,e)=>{const t=Uh(i),n=Ct(512,128,s=>{s.fillStyle="#1c2129",s.fillRect(0,0,512,128),s.fillStyle=e,s.fillRect(0,0,512,26),s.fillStyle="rgba(255,255,255,0.85)";for(let r=14;r<480;r+=34+t()*60)s.fillRect(r,8,18+t()*42,10);for(let r=8;r<500;){const o=52+t()*78,a=s.createLinearGradient(0,34,0,128),c=t()<.78;a.addColorStop(0,c?"#ffdf9e":"#bfe2ff"),a.addColorStop(1,c?"#8a5a28":"#33506e"),s.fillStyle=a,s.globalAlpha=.72+t()*.28,s.fillRect(r,36,o-10,86),s.globalAlpha=1,s.fillStyle="rgba(0,0,0,0.55)";for(let l=r+16;l<r+o-12;l+=18)s.fillRect(l,36,3,86);if(t()<.3)for(let l=0;l<o-10;l+=16)s.fillStyle=l/16%2?"rgba(20,24,32,0.9)":e,s.fillRect(r+l,30,16,9);r+=o+8}});return n.repeat.set(.045,.24),new Xe({map:n,emissiveMap:n,emissive:16777215,emissiveIntensity:.34,roughness:.6})},f1=()=>Ct(256,256,i=>{i.fillStyle="#2b3342",i.fillRect(0,0,256,256);for(let e=0;e<5e3;e++)i.fillStyle=`rgba(200,205,215,${Math.random()*.09})`,i.fillRect(Math.random()*256,Math.random()*256,2,2);i.strokeStyle="rgba(0,0,0,0.35)",i.lineWidth=3,i.strokeRect(4,4,248,248)});function ji(i,e,t,n){const s=e.clone().sub(i),r=s.length();s.normalize();const o=new D(-s.z,0,s.x).multiplyScalar(t/2),a=new At,c=[i.clone().add(o),i.clone().sub(o),e.clone().add(o),e.clone().sub(o)];return c.forEach(l=>{l.y=n}),a.setFromPoints(c),a.setIndex([0,1,2,1,3,2]),a.setAttribute("uv",new dt([0,0,1,0,0,r/14,1,r/14],2)),a.computeVertexNormals(),a}const Vn=new Map;function at(i,e,t,n=.12){const s=`r${i},${e},${t},${n}`;return Vn.has(s)||Vn.set(s,new sl(i,e,t,3,Math.min(n,e/2.01,t/2.01))),Vn.get(s)}function ot(i,e,t){const n=`b${i},${e},${t}`;return Vn.has(n)||Vn.set(n,new oi(i,e,t)),Vn.get(n)}function Wt(i,e,t,n=14){const s=`c${i},${e},${t},${n}`;return Vn.has(s)||Vn.set(s,new Bt(i,e,t,n)),Vn.get(s)}const Fo=new Map,Fa=i=>(Fo.has(i)||Fo.set(i,new ns({color:i,metalness:.42,roughness:.24,clearcoat:1,clearcoatRoughness:.14,envMapIntensity:1.3})),Fo.get(i)),st={glass:new ns({color:2242124,metalness:.9,roughness:.06,clearcoat:1,envMapIntensity:1.7}),trim:new Xe({color:1316636,roughness:.65,metalness:.3}),chrome:new Xe({color:13094616,metalness:.95,roughness:.18}),tyre:new Xe({color:1118484,roughness:.92,bumpMap:Ct(128,32,i=>{i.fillStyle="#808080",i.fillRect(0,0,128,32),i.fillStyle="#2a2a2a";for(let e=0;e<128;e+=10)i.save(),i.translate(e,16),i.rotate(.5),i.fillRect(-2,-20,4,40),i.restore()}),bumpScale:.6}),head:new Xe({color:16773828,emissive:16768906,emissiveIntensity:3.4}),drl:new Xe({color:15398655,emissive:12575487,emissiveIntensity:2.6}),tail:new Xe({color:6949386,emissive:14159631,emissiveIntensity:2.6}),white:new ns({color:15922422,metalness:.25,roughness:.35,clearcoat:.6})};function Fc(i,e,t,n){return Ct(320,128,s=>{s.fillStyle=e,s.strokeStyle=n,s.lineWidth=12,s.beginPath(),s.roundRect(8,8,304,112,34),s.fill(),s.stroke(),s.fillStyle=t,s.font="900 64px Arial",s.textAlign="center",s.textBaseline="middle",s.fillText(i,160,68)})}function Ts(i,e,t,n=""){return Ct(256,96,s=>{s.fillStyle=e,s.fillRect(0,0,256,96),s.fillStyle=t,s.font="900 52px Arial",s.textAlign="center",s.textBaseline="middle",s.fillText(i,128,n?38:50),n&&(s.font="700 24px Arial",s.fillText(n,128,74))})}const d1=()=>Ct(128,32,i=>{for(let e=0;e<2;e++)for(let t=0;t<16;t++)i.fillStyle=(t+e)%2?"#111":"#f5f5f5",i.fillRect(t*8,e*16,8,16)}),Is=()=>Ct(128,128,i=>{const e=i.createRadialGradient(64,64,2,64,64,64);e.addColorStop(0,"rgba(255,255,255,0.9)"),e.addColorStop(.35,"rgba(255,255,255,0.35)"),e.addColorStop(1,"rgba(255,255,255,0)"),i.fillStyle=e,i.fillRect(0,0,128,128)});let En=null;function We(i,e,t,n,s,r,o=0){const a=new Re(e,t);return a.position.set(n,s,r),a.rotation.z=o,a.castShadow=!0,i.add(a),a}function Oc(i,e={}){const t=new zt,n=new zt;t.add(n);const s=Fa(i),r=e.variant??0,o=!!e.taxi;We(n,at(5.05,.54,1.94,.17),s,0,.52,0),We(n,at(4.7,.32,1.86,.15),s,-.05,.86,0),We(n,at(1.75,.17,1.7,.08),s,1.62,.98,0,-.06),r!==3&&We(n,at(1.2,.15,1.74,.07),s,-1.94,1,0,.04),We(n,at(.34,.42,1.98,.14),st.trim,2.42,.5,0),We(n,at(.3,.42,1.98,.14),st.trim,-2.42,.52,0),We(n,ot(.1,.26,1.15),st.trim,2.56,.78,0),We(n,ot(4.3,.16,2.06),st.trim,0,.3,0);const a=r===3?{len:1.7,x:1.25,h:.88}:r===4?{len:1.8,x:.85,h:.66}:r===2?{len:2.9,x:-.35,h:.72}:r===1?{len:2.7,x:-.45,h:.58}:{len:2.5,x:-.38,h:.54},c=1+a.h/2;if(We(n,at(a.len,a.h,1.68,.2),st.glass,a.x,c,0),We(n,at(a.len*.74,.11,1.46,.05),s,a.x-.1,c+a.h/2+.02,0),o){for(const v of[.85,-.85])We(n,ot(.09,a.h*.92,.07),st.trim,a.x+.12,c,v);for(const v of[.98,-.98])We(n,ot(4.2,.045,.02),st.chrome,-.05,.92,v)}for(const v of o?[.8,-.8]:[])We(n,ot(.14,a.h,.1),s,a.x+a.len/2-.18,c,v,-.32),We(n,ot(.16,a.h,.1),s,a.x-a.len/2+.2,c,v,.3),We(n,ot(.3,.07,.07),st.trim,a.x+a.len/2-.05,c+.08,v*1.14),We(n,at(.34,.2,.1,.04),s,a.x+a.len/2-.05,c+.1,v*1.24);if(r===2)for(const v of[.62,-.62])We(n,Wt(.045,.045,2.2,8),st.chrome,a.x-.1,c+a.h/2+.16,v).rotation.z=Math.PI/2;if(r===4){for(const v of[.92,-.92])We(n,ot(1.9,.5,.12),s,-1.45,1.05,v);We(n,ot(.12,.5,1.9),s,-2.38,1.05,0)}r===3&&We(n,at(2.9,1.15,1.94,.14),s,-.95,1.42,0);for(const v of[.64,-.64]){We(n,at(.16,.24,.52,.07),st.trim,2.5,.86,v),We(n,at(.1,.17,.44,.06),st.head,2.58,.86,v),We(n,ot(.06,.05,.46),st.drl,2.62,.99,v);for(let C=0;C<(o?3:1);C++)We(n,at(.1,.15,o?.15:.44,.04),st.tail,-2.56,.84,o?v+(C-1)*.19*Math.sign(v):v);if(o){We(n,ot(.08,.07,.3),new Xe({color:8010757,emissive:16747546,emissiveIntensity:.9}),2.6,.72,v);const C=We(n,Wt(.055,.055,.22,10),st.chrome,-2.6,.3,v*.82);C.rotation.z=Math.PI/2}}We(n,ot(.08,.07,1.5),st.tail,-2.57,.93,0),We(n,ot(.1,.14,.66),st.trim,-2.57,.8,0);const l=We(n,ot(.08,a.h*.72,1.42),st.glass,a.x-a.len/2+.02,c+.04,0,.34);l.castShadow=!1;const h=We(n,ot(.08,a.h*.72,1.42),st.glass,a.x+a.len/2-.02,c+.04,0,-.36);if(h.castShadow=!1,We(n,ot(.05,.19,.58),st.white,-2.62,.8,0),o){We(n,ot(.06,.05,1.72),st.trim,-2.58,1.02,0),We(n,at(.42,.07,1.66,.03),s,-2.34,1.13,0,.1);for(const v of[-.6,-.2,.2,.6])We(n,ot(.3,.2,.06),st.trim,-2.5,.26,v)}const u=[],f=[],p=new Ei(.5,.08,8,20,Math.PI),g=[];for(const[v,C,P]of[[1.62,.98,1],[1.62,-.98,1],[-1.62,.98,0],[-1.62,-.98,0]]){if(o){const b=new Re(p,st.trim);b.position.set(v,.42,C*1.02),n.add(b)}const A=new zt;A.position.set(v,.4,C),t.add(A);const L=new zt;A.add(L);const y=new Re(Wt(.4,.4,.3,28),st.tyre);y.rotation.x=Math.PI/2,L.add(y);const M=new Re(Wt(.23,.23,.32,16),st.chrome);if(M.rotation.x=Math.PI/2,L.add(M),o){const b=new Re(Wt(.09,.09,.36,10),st.chrome);b.rotation.x=Math.PI/2,L.add(b)}if(o){const b=new Re(new nn(.34,24),new nt({color:2764340,transparent:!0,opacity:0,depthWrite:!1}));b.position.z=Math.sign(C)*.17,C<0&&(b.rotation.y=Math.PI),A.add(b),g.push(b)}u.push(L),P&&f.push(A)}t.userData.spins=u,t.userData.steers=f,t.userData.shell=n,t.userData.blurDiscs=g;const x=e.taxi||e.police;if(e.taxi)for(const v of[1.02,-1.02]){for(const C of[.62,-.55])We(n,ot(.035,.62,.02),st.trim,C,.78,v);for(const C of[.35,-.82])We(n,ot(.3,.05,.03),st.chrome,C,.98,v)}if(e.taxi){const v=new Xe({map:Ts("TAXI","#fff6d8","#161006"),emissive:16766826,emissiveIntensity:.9,emissiveMap:Ts("TAXI","#000","#ffd76a")});We(n,at(.82,.26,.42,.05),v,a.x-.08,c+a.h/2+.18,0);const C=new Xe({map:d1(),roughness:.5});C.map.repeat.set(3,1);for(const P of[1.03,-1.03]){const A=new Re(new Zt(4.4,.3),C);A.position.set(0,.64,P),P<0&&(A.rotation.y=Math.PI),n.add(A)}}if(e.police){const v=new Xe({map:Ts("POLICE","#f2f4f6","#14213d","SEATTLE"),roughness:.4});for(const N of[1.03,-1.03]){const F=new Re(new Zt(2.5,.78),v);F.position.set(-.15,.72,N),N<0&&(F.rotation.y=Math.PI),n.add(F),We(n,ot(4.6,.14,.03),Fa(1920728),0,.36,N)}const C=new nt({color:724500});We(n,at(1.5,.12,1.72,.05),C,1.62,1.2,0,-.07),We(n,ot(.1,.5,1.66),C,2.54,.7,0),We(n,ot(.1,.22,1.7),new nt({color:1920728}),2.56,.42,0);const P=new nt({map:Ts("POLICE","#0b0e14","#ffffff")}),A=new Re(new Zt(1.86,.64),P);A.position.set(2.64,1.04,0),A.rotation.y=Math.PI/2,n.add(A);const L=new Zt(1.55,.58);L.rotateX(-Math.PI/2),L.rotateY(Math.PI/2),We(n,ot(.62,.07,1.62),new nt({color:15659766}),1.72,1.33,0);const y=new Re(L,new nt({map:Ts("POLICE","#eef2f6","#0b0e14")}));y.position.set(1.72,1.41,0),y.rotation.z=-.07,y.renderOrder=3,n.add(y),En??(En=Is());for(const N of[.64,-.64]){const F=new Si(new Kn({map:En,color:16773828,transparent:!0,opacity:.42,blending:xn,depthWrite:!1}));F.position.set(2.72,.86,N),F.scale.setScalar(1.15),n.add(F)}for(const N of[.55,-.55])We(n,Wt(.06,.06,.85,8),st.trim,2.78,.62,N);for(const N of[.42,.82]){const F=We(n,Wt(.06,.06,1.3,8),st.trim,2.78,N,0);F.rotation.x=Math.PI/2}We(n,at(.54,.14,1.86,.05),st.trim,a.x-.08,c+a.h/2+.18,0);const M=We(n,at(.62,.48,.9,.07),new nt({color:16722474}),a.x-.08,c+a.h/2+.36,.46),b=We(n,at(.62,.48,.9,.07),new nt({color:2776319}),a.x-.08,c+a.h/2+.36,-.46);En??(En=Is());const R=(N,F)=>{const B=new Si(new Kn({map:En,color:N,transparent:!0,opacity:0,blending:xn,depthWrite:!1}));return B.position.set(a.x-.08,c+a.h/2+.34,F),B.scale.setScalar(4.2),n.add(B),B};t.userData.red=M,t.userData.blue=b,t.userData.redGlow=R(16722474,.46),t.userData.blueGlow=R(2776319,-.46);const I=new Re(new nn(5.2,24),new nt({color:16719904,transparent:!0,opacity:0,depthWrite:!1}));I.rotation.x=-Math.PI/2,I.position.y=.09,t.add(I),t.userData.glow=I}const m=new Re(new nn(2.9,24),new nt({color:0,transparent:!0,opacity:.8,depthWrite:!1}));m.rotation.x=-Math.PI/2,m.position.y=.04,m.scale.set(1.05,.44,1),t.add(m);const d=Ct(64,256,v=>{const C=v.createLinearGradient(0,0,0,256);C.addColorStop(0,"rgba(255,255,255,0.85)"),C.addColorStop(1,"rgba(255,255,255,0)"),v.fillStyle=C,v.fillRect(0,0,64,256);const P=v.createLinearGradient(0,0,64,0);P.addColorStop(0,"rgba(0,0,0,1)"),P.addColorStop(.5,"rgba(0,0,0,0)"),P.addColorStop(1,"rgba(0,0,0,1)"),v.globalCompositeOperation="destination-out",v.fillStyle=P,v.fillRect(0,0,64,256)}),_=(v,C,P,A)=>{const L=new Re(new Zt(1.5,P),new nt({map:d,color:v,transparent:!0,opacity:A,blending:xn,depthWrite:!1}));return L.rotation.x=-Math.PI/2,L.rotation.z=C<0?Math.PI:0,L.position.set(C,.1,0),L.renderOrder=4,t.add(L),L};_(16722474,-8.5,15,x?.55:.42),_(16767392,9.5,17,x?.5:.38);const E=new Re(new nn(7,24),new nt({color:16768922,transparent:!0,opacity:x?.17:.14,depthWrite:!1}));if(E.rotation.x=-Math.PI/2,E.position.set(9.5,.06,0),E.scale.set(1.7,.55,1),t.add(E),e.taxi){const v=new jn;v.moveTo(2.4,-.85),v.lineTo(10.5,-2.9),v.lineTo(10.5,2.9),v.lineTo(2.4,.85),v.closePath();const C=new Bn(v);C.rotateX(-Math.PI/2);const P=new Re(C,new nt({color:16767372,transparent:!0,opacity:.27,blending:xn,depthWrite:!1}));P.position.y=.17,P.renderOrder=5,t.add(P);const A=new jn;A.moveTo(2.4,-.42),A.lineTo(11.5,-1.25),A.lineTo(11.5,1.25),A.lineTo(2.4,.42),A.closePath();const L=new Bn(A);L.rotateX(-Math.PI/2);const y=new Re(L,new nt({color:16773312,transparent:!0,opacity:.34,blending:xn,depthWrite:!1}));y.position.y=.19,y.renderOrder=5,t.add(y),En??(En=Is());const M=(b,R,I,N,F)=>{const B=new Si(new Kn({map:En,color:b,transparent:!0,opacity:F,blending:xn,depthWrite:!1}));B.position.set(R,I,0),B.scale.setScalar(N),n.add(B)};M(16769696,2.85,.88,3,.75),M(16722474,-2.95,.92,3.8,1)}return t}const gn=new Map;function p1(i,e){const t=c=>_n(c.map(l=>l.index?l.toNonIndexed():l)),n=new zt,s=new zt;n.add(s);const r=`light${e}`;if(!gn.has(r)){const c=e===2||e===3,l=e===3?1.7:e===2?2.9:e===1?2.7:2.5,h=e===3?1.25:e===4?.85:-.38,u=c?.8:.56;gn.set(r,t([at(5.05,.54,1.94,.17).clone().translate(0,.52,0),at(4.7,.32,1.86,.15).clone().translate(-.05,.86,0),at(1.75,.17,1.7,.08).clone().translate(1.62,.98,0),at(l*.74,.11,1.46,.05).clone().translate(h-.1,1.06+u,0),...e===3?[at(2.9,1.15,1.94,.14).clone().translate(-.95,1.42,0)]:[],...e===4?[ot(1.9,.5,.12).clone().translate(-1.45,1.05,.92),ot(1.9,.5,.12).clone().translate(-1.45,1.05,-.92)]:[]])),gn.set(r+"glass",t([at(l,u,1.68,.2).clone().translate(h,1+u/2,0)])),gn.set(r+"trim",t([at(.34,.42,1.98,.14).clone().translate(2.42,.5,0),at(.3,.42,1.98,.14).clone().translate(-2.42,.52,0),ot(4.3,.16,2.06).clone().translate(0,.3,0),...[1.62,-1.62].flatMap(f=>[.98,-.98].map(p=>Wt(.4,.4,.3,18).clone().rotateX(Math.PI/2).translate(f,.4,p)))])),gn.set(r+"lights",t([ot(.1,.17,.44).clone().translate(2.58,.86,.64),ot(.1,.17,.44).clone().translate(2.58,.86,-.64)])),gn.set(r+"tails",t([ot(.1,.15,.5).clone().translate(-2.56,.84,.64),ot(.1,.15,.5).clone().translate(-2.56,.84,-.64),ot(.08,.07,1.5).clone().translate(-2.57,.93,0)]))}const o=(c,l)=>{const h=new Re(c,l);return h.castShadow=!0,s.add(h),h};o(gn.get(r),Fa(i)),o(gn.get(r+"glass"),st.glass),o(gn.get(r+"trim"),st.trim),o(gn.get(r+"lights"),st.head),o(gn.get(r+"tails"),st.tail);const a=new Re(new nn(3.3,20),new nt({color:0,transparent:!0,opacity:.66,depthWrite:!1}));return a.rotation.x=-Math.PI/2,a.position.y=.04,a.scale.set(1.18,.5,1),n.add(a),n.userData.spins=[],n.userData.steers=[],n.userData.shell=s,n.userData.blurDiscs=[],n}function Oo(i,e,t,n=0){const s=i.userData.spins;if(s)for(const a of s)a.rotation.z-=e*t/.4;const r=i.userData.blurDiscs;if(r)for(const a of r)a.material.opacity=Math.min(.62,Math.max(0,(Math.abs(e)-11)/42));const o=i.userData.steers;if(o)for(const a of o)a.rotation.y=n}class m1{constructor(e){He(this,"renderer");He(this,"scene",new Pf);He(this,"camera");He(this,"isoCam",new nl(-1,1,1,-1,1,5200));He(this,"chaseCam",new Jt(58,1,.5,4200));He(this,"camMode",new URLSearchParams(location.search).get("cam")==="chase"?"chase":"iso");He(this,"viewH",146);He(this,"homeOcclude",!1);He(this,"mirrorVisible",!1);He(this,"isoHide",[]);He(this,"playerRing",new zt);He(this,"skyMesh");He(this,"introDim");He(this,"mirrorInfo",{dist:0,scale:0,fovDeg:0,estHeightPx:0,estWidthPx:0,index:-1});He(this,"playerCar");He(this,"policeCars",[]);He(this,"trafficCars",[]);He(this,"cones",[]);He(this,"exitGroup",new zt);He(this,"sun");He(this,"camHeading",0);He(this,"introT",0);He(this,"streaks");He(this,"smoke");He(this,"smokeData");He(this,"frame",0);He(this,"fps",0);He(this,"buildingMeshes",[]);He(this,"policeLight",new lc(16719904,0,130,1.5));He(this,"policeLight2",new lc(2250239,0,130,1.5));He(this,"policeWash");He(this,"mirrorCam",new Jt(34,198/108,.5,900));He(this,"hemi");He(this,"mirrorEnabled",!0);He(this,"mirrorRect",{x:0,y:0,w:198,h:108});He(this,"mirrorHide",[]);He(this,"signalLights",null);He(this,"signalAt",-1);He(this,"drawCalls",0);He(this,"prevSpeed",0);He(this,"camBackSmooth",Ke.cameraBack);He(this,"fxObjects",[]);He(this,"effectsOn",!0);He(this,"fogSprites",[]);He(this,"lampPts",[]);He(this,"playerPin",new zt);He(this,"guideChevrons",[]);He(this,"junctionArrow");He(this,"routeLine",new zt);He(this,"routeKey","");this.renderer=new c1({canvas:e,antialias:!0,powerPreference:"high-performance"}),this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.75)),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=Yc,this.renderer.shadowMap.autoUpdate=!1,this.renderer.toneMapping=Jc,this.renderer.toneMappingExposure=1.36,this.camera=this.camMode==="iso"?this.isoCam:this.chaseCam,this.scene.fog=new Za(4014688,780,2600),this.scene.background=new Ne(3491438);const t=Ct(1024,512,A=>{const L=A.createLinearGradient(0,0,0,512);L.addColorStop(0,"#0a1122"),L.addColorStop(.3,"#22335c"),L.addColorStop(.44,"#5d5570"),L.addColorStop(.495,"#d07f42"),L.addColorStop(.52,"#6e4a38"),L.addColorStop(.58,"#241c18"),L.addColorStop(1,"#100d0b"),A.fillStyle=L,A.fillRect(0,0,1024,512);let y=4242;const M=()=>(y=y*16807%2147483647,y/2147483647);for(let R=0;R<420;R++){const I=M()*200;A.fillStyle=`rgba(255,255,255,${(1-I/210)*(.25+M()*.65)})`,A.fillRect(M()*1024,I,M()<.12?2.4:1.3,1.3)}for(let R=0;R<26;R++){const I=120+M()*120,N=180+M()*420,F=M()*1024,B=A.createRadialGradient(F,I,4,F,I,N/2);B.addColorStop(0,`rgba(38,34,58,${.34+M()*.3})`),B.addColorStop(1,"rgba(38,34,58,0)"),A.fillStyle=B,A.beginPath(),A.ellipse(F,I,N/2,13+M()*16,0,0,7),A.fill(),A.fillStyle=`rgba(255,150,80,${.1+M()*.14})`,A.beginPath(),A.ellipse(F,I+12,N/2.4,5,0,0,7),A.fill()}const b=A.createRadialGradient(790,88,4,790,88,46);b.addColorStop(0,"rgba(240,246,255,0.95)"),b.addColorStop(.32,"rgba(220,232,255,0.85)"),b.addColorStop(.4,"rgba(190,210,255,0.18)"),b.addColorStop(1,"rgba(190,210,255,0)"),A.fillStyle=b,A.beginPath(),A.arc(790,88,46,0,7),A.fill()}),n=Ct(512,256,A=>{const L=A.createLinearGradient(0,0,0,256);L.addColorStop(0,"#16233f"),L.addColorStop(.42,"#4a5a86"),L.addColorStop(.5,"#e8955a"),L.addColorStop(.56,"#3a2e28"),L.addColorStop(1,"#0c0e12"),A.fillStyle=L,A.fillRect(0,0,512,256);const y=["#ff2e88","#22d3ee","#ffb020","#2effa8","#ffd98c","#7c5cff"];let M=777;const b=()=>(M=M*16807%2147483647,M/2147483647);for(let R=0;R<90;R++)A.fillStyle=y[R%y.length],A.globalAlpha=.35+b()*.6,A.fillRect(b()*512,118+b()*26,3+b()*16,2+b()*5);A.globalAlpha=1});n.mapping=Nr,this.scene.environment=n,this.scene.environmentIntensity=.62;const s=new Re(new Zn(2600,24,16),new nt({map:t,side:qt,fog:!1}));this.skyMesh=s,this.scene.add(s);const r=Ze.bounds;this.introDim=new Re(new Zt(4600,4600),new nt({color:395798,transparent:!0,opacity:.32,depthWrite:!1,fog:!1})),this.introDim.rotation.x=-Math.PI/2,this.introDim.position.set((r.minX+r.maxX)/2,30,5.800000000000011/2),this.introDim.renderOrder=990,this.introDim.visible=!1,this.scene.add(this.introDim);const o=new Sd(11060464,3812380,1.5);this.hemi=o,this.scene.add(o),this.sun=new wd(16754784,2.9),this.sun.castShadow=!0,this.sun.shadow.mapSize.set(1024,1024);const a=this.sun.shadow.camera;a.left=-185,a.right=185,a.top=185,a.bottom=-185,a.far=1500,this.sun.shadow.bias=-2e-4,this.sun.shadow.normalBias=.9,this.sun.shadow.radius=5,this.scene.add(this.sun,this.sun.target),this.buildCity(),this.scene.add(this.policeLight,this.policeLight2),this.policeWash=new Re(new nn(30,32),new nt({color:16719904,transparent:!0,opacity:0,depthWrite:!1})),this.policeWash.rotation.x=-Math.PI/2,this.policeWash.position.y=.14,this.scene.add(this.policeWash),this.playerCar=Oc(16233728,{taxi:!0}),this.scene.add(this.playerCar);const c=new nt({color:16766826,transparent:!0,opacity:1,depthTest:!1,fog:!1}),l=new Re(new Ei(7.8,.34,8,44),c);l.rotation.x=Math.PI/2,l.renderOrder=990;const h=new jn;h.moveTo(2.6,0),h.lineTo(-1.4,2.1),h.lineTo(-.2,0),h.lineTo(-1.4,-2.1),h.closePath();const u=new Bn(h);u.rotateX(-Math.PI/2);const f=new Re(u,c);f.position.set(11.2,0,0),f.scale.setScalar(2),f.renderOrder=991,this.playerRing.add(l,f),this.scene.add(this.playerRing);const p=new Re(new Ei(21,3.6,10,44),new nt({color:16766826,fog:!1,depthTest:!1}));p.rotation.x=Math.PI/2,p.position.y=1.2;const g=new Re(new Bt(9.5,9.5,2,28),new nt({color:16233728,fog:!1,depthTest:!1}));g.position.y=1.2,p.renderOrder=999,g.renderOrder=999;const x=new Si(new Kn({map:Fc("YOU","#0a0d14","#ffffff","#ffd76a"),transparent:!0,depthTest:!1,fog:!1}));x.scale.set(150,60,1),x.position.y=66,x.name="youLabel",x.renderOrder=999,this.playerPin.add(p,g,x),this.playerPin.visible=!1,this.scene.add(this.playerPin);const m=140,d=new Float32Array(m*6);for(let A=0;A<m;A++){const L=Math.random()*Math.PI*2,y=14+Math.random()*42,M=Math.cos(L)*y,b=Math.random()*16+1,R=Math.sin(L)*y;d.set([M,b,R,M,b,R+3.2],A*6)}const _=new At;_.setAttribute("position",new Yt(d,3)),this.streaks=new Kl(_,new Pa({color:13624575,transparent:!0,opacity:0})),this.scene.add(this.streaks),this.smokeData=new Float32Array(720);const E=new At;E.setAttribute("position",new Yt(this.smokeData,3)),this.smoke=new Bf(E,new gh({color:14212582,size:2.6,transparent:!0,opacity:.4,depthWrite:!1})),this.scene.add(this.smoke);const v=new jn;v.moveTo(3.1,0),v.lineTo(-1.5,1.35),v.lineTo(-.3,0),v.lineTo(-1.5,-1.35),v.closePath();const C=new Bn(v);C.rotateX(-Math.PI/2);const P=new zf(C);for(let A=0;A<6;A++){const L=new Re(C,new nt({color:1368264,transparent:!0,opacity:.5,depthWrite:!1})),y=new Kl(P,new Pa({color:12582898,transparent:!0,opacity:.95}));y.position.y=.03,L.add(y),L.position.y=.22,L.renderOrder=6,L.visible=!1,this.scene.add(L),this.guideChevrons.push(L)}this.junctionArrow=new Re(C,new nt({color:3080074,transparent:!0,opacity:.95,depthWrite:!1,depthTest:!1})),this.junctionArrow.scale.setScalar(4.2),this.junctionArrow.position.y=1.4,this.junctionArrow.renderOrder=996,this.junctionArrow.visible=!1,this.scene.add(this.junctionArrow),this.routeLine.visible=!1,this.scene.add(this.routeLine),this.resize()}setEffects(e){this.effectsOn=e;for(const t of this.fxObjects)t.visible=e;this.sun.castShadow=e}buildCity(){const e=Ze.bounds,t=new Re(new Zt(5200,5200),new Xe({color:1523822,metalness:.85,roughness:.18}));t.rotation.x=-Math.PI/2,t.position.set(-900,-.6,0),this.scene.add(t);const n=new Re(new Zt(3400,3400),new Xe({color:4015184,roughness:.95}));n.rotation.x=-Math.PI/2,n.position.set((e.minX+e.maxX)/2,-.08,5.800000000000011/2),n.receiveShadow=!0,this.scene.add(n);const s=new Xe({color:2050604,roughness:1});for(const Z of Ze.details.parks){const X=new jn;Z[0].forEach((ge,ve)=>{if(ve%2===0){const T=ge,S=Z[0][ve+1];ve===0?X.moveTo(T,S):X.lineTo(T,S)}});const W=new Re(new Bn(X),s);W.rotation.x=-Math.PI/2,W.position.y=.02,W.receiveShadow=!0,this.scene.add(W)}const r=h1(),o=new Xe({...r,normalScale:new fe(.7,.7),roughness:1,envMapIntensity:.35,side:Pt}),a=Nc(),c=new ns({...a,normalScale:new fe(.55,.55),metalness:.32,roughness:1,clearcoat:.65,clearcoatRoughness:.32,envMapIntensity:1.15,side:Pt}),l=Ct(64,128,Z=>{Z.fillStyle="#ffffff",Z.fillRect(0,0,64,128);let X=31337;const W=()=>(X=X*16807%2147483647,X/2147483647);Z.fillStyle="rgba(30,32,38,0.85)";for(let ge=0;ge<260;ge++)Z.fillRect(W()*64,W()*128,2+W()*7,1.6+W()*4)}),h=new Xe({color:16111466,map:l,roughness:.55,emissive:6967816,emissiveIntensity:.35,side:Pt}),u=new Xe({color:14673646,map:l,transparent:!0,opacity:.82,roughness:.55,emissive:3752526,emissiveIntensity:.3,side:Pt}),f=[],p=[],g=[],x=[],m=[],d=Z=>Z==="primary"?24:Z==="secondary"?20:16;for(const Z of Ze.edges){const X=St.get(Z.from),W=St.get(Z.to),ge=d(Z.roadClass);f.push(ji(Ot(X.x,X.y),Ot(W.x,W.y),ge+5,.03)),p.push(ji(Ot(X.x,X.y),Ot(W.x,W.y),ge,.07));{const z=Math.hypot(W.x-X.x,W.y-X.y),V=(W.x-X.x)/z,te=(W.y-X.y)/z;for(const Y of[-(ge/2+.55),ge/2+.55])m.push(ji(Ot(X.x-te*Y,X.y+V*Y),Ot(W.x-te*Y,W.y+V*Y),.6,.055))}const ve=Math.hypot(W.x-X.x,W.y-X.y),T=(W.x-X.x)/ve,S=(W.y-X.y)/ve;for(let z=7;z<ve-5;z+=11){const V=X.x+T*z,te=X.y+S*z;g.push(ji(Ot(V-T*2.2,te-S*2.2),Ot(V+T*2.2,te+S*2.2),.42,.1));for(const Y of[-ge/4,ge/4]){const we=V-S*Y,de=te+T*Y;x.push(ji(Ot(we-T*2.6,de-S*2.6),Ot(we+T*2.6,de+S*2.6),.26,.1))}}}const _=new Xe({color:11045166,map:l,roughness:.7,side:Pt});for(const[Z,X]of[[f,o],[p,c],[g,h],[x,u],[m,_]]){const W=new Re(_n(Z),X);W.receiveShadow=!0,this.scene.add(W)}const E=new ns({...Nc(),normalScale:new fe(.55,.55),metalness:.32,roughness:1,clearcoat:.65,clearcoatRoughness:.32,envMapIntensity:1.15}),v=Ze.nodes.map(Z=>{const X=new nn(11.5,28);return X.rotateX(-Math.PI/2),X.translate(Z.x,.075,-Z.y),X}),C=new Re(_n(v),E);C.receiveShadow=!0,this.scene.add(C);const A=[["#8a6a52",11,.13,.052,"brick"],["#3d5875",23,.15,.05,"glass"],["#7d5a48",37,.15,.05,"brick"],["#8d8272",41,.12,.054,"stone"],["#2f4a63",53,.16,.048,"glass"],["#6d6257",67,.16,.052,"stone"],["#96684e",71,.11,.05,"brick"],["#46586b",83,.19,.05,"glass"],["#7a6f63",97,.14,.053,"stone"],["#5d4a3e",103,.17,.049,"brick"]].map(([Z,X,W,ge,ve])=>u1(Z,X,W,ge,ve)),L=[Ki(201,"#b91c1c"),Ki(211,"#0e7490"),Ki(223,"#b45309"),Ki(239,"#14532d"),Ki(251,"#6d28d9"),Ki(263,"#9a3412")],y=L.map(()=>[]),M=[],b=[],R=new Xe({map:f1(),color:7831694,roughness:.95});R.map.repeat.set(.04,.04);const I=new lt,N=Z=>(Z*2654435761>>>0)/4294967296;Ze.details.buildings.forEach(([Z,X],W)=>{let ge=0,ve=0;const T=Z.length/2;for(let ie=0;ie<Z.length;ie+=2)ge+=Z[ie]/T,ve+=Z[ie+1]/T;const S=ie=>Z.map((ue,Me)=>Me%2===0?ge+(ue-ge)*ie:ve+(ue-ve)*ie),z=ie=>{const ue=new jn;for(let Me=0;Me<ie.length;Me+=2){const le=ie[Me],ne=ie[Me+1];Me===0?ue.moveTo(le,ne):ue.lineTo(le,ne)}return ue},V=S(.72),te=z(V),Y=Math.min(150,10+X*3.4),we=new xi(te,{depth:Y,bevelEnabled:!1});we.rotateX(-Math.PI/2);const de=A[Math.floor(N(W)*A.length)].clone();de.color.setHSL(.07+N(W+500)*.12,.05+N(W+900)*.1,.8+N(W+1300)*.3);const Te=R.clone();Te.color.setHSL(.6,.08,.34+N(W+2100)*.22);const Ae=new Re(we,[Te,de]);Ae.castShadow=!0,Ae.receiveShadow=!0,this.scene.add(Ae);let he=1e9,_e=-1e9,Oe=1e9,Pe=-1e9;for(let ie=0;ie<V.length;ie+=2)he=Math.min(he,V[ie]),_e=Math.max(_e,V[ie]),Oe=Math.min(Oe,V[ie+1]),Pe=Math.max(Pe,V[ie+1]);this.buildingMeshes.push({mesh:Ae,mats:[Te,de],minX:he,maxX:_e,minY:Oe,maxY:Pe,height:Y});const xe=new xi(z(S(.745)),{depth:4.4,bevelEnabled:!1});xe.rotateX(-Math.PI/2),y[Math.floor(N(W+77)*L.length)].push(xe);const qe=new Bn(z(S(.745)));if(qe.rotateX(-Math.PI/2),qe.translate(0,4.46,0),b.push(qe),X>=14){const ie=8+N(W+31)*16,ue=new xi(z(S(.5)),{depth:ie,bevelEnabled:!1});ue.rotateX(-Math.PI/2),ue.translate(0,Y,0);const Me=de.clone(),le=R.clone();le.color.copy(Te.color);const ne=new Re(ue,[le,Me]);ne.castShadow=!0,this.scene.add(ne),this.buildingMeshes.push({mesh:ne,mats:[le,Me],minX:he,maxX:_e,minY:Oe,maxY:Pe,height:Y+ie})}{const ie=new xi(z(S(.755)),{depth:1.15,bevelEnabled:!1});if(ie.rotateX(-Math.PI/2),ie.translate(0,Y-1.15,0),M.push(ie),X>=12){const ue=new xi(z(S(.74)),{depth:.8,bevelEnabled:!1});ue.rotateX(-Math.PI/2),ue.translate(0,Y*.55,0),M.push(ue)}}const O=new Bn(te);O.rotateX(-Math.PI/2),O.translate(0,Y+.06,0)}),y.forEach((Z,X)=>{if(!Z.length)return;const W=new Re(_n(Z),L[X]);this.scene.add(W),this.mirrorHide.push(W)});const F=new Re(_n(b),new Xe({color:2304048,roughness:.95}));this.scene.add(F),this.mirrorHide.push(F);const B=new Re(_n(M),new Xe({color:9274488,roughness:.85,envMapIntensity:.4}));B.castShadow=!0,this.scene.add(B),this.mirrorHide.push(B),this.isoHide.push(B);const q=new ft(new oi(6,3,5),new Xe({color:16777215,roughness:.9}),Ze.details.buildings.length*2),k=[4870752,6116936,4147778,6508618,4608875].map(Z=>new Ne(Z)),Q=new ft(new Bt(2.6,3,6.5,12),new Xe({color:7031347,roughness:.9}),Math.ceil(Ze.details.buildings.length/4));let oe=0;Ze.details.buildings.forEach(([Z,X],W)=>{let ge=0,ve=0;const T=Z.length/2;for(let V=0;V<Z.length;V+=2)ge+=Z[V]/T,ve+=Z[V+1]/T;const S=Math.min(150,10+X*3.4),z=new wn().setFromEuler(new Xt(0,N(W+7)*Math.PI,0));for(let V=0;V<2;V++){const te=V===0?.8+N(W+13)*.9:.35+N(W+17)*.55;I.compose(new D(ge+(N(W+V*3)-.5)*9,S+1.5*te,-ve+(N(W+V*5+2)-.5)*9),z,new D(te,te,te)),q.setMatrixAt(W*2+V,I),q.setColorAt(W*2+V,k[Math.floor(N(W+V)*k.length)])}W%4===0&&oe<Q.count&&(I.makeTranslation(ge+4,S+3.4,-ve-3),Q.setMatrixAt(oe++,I))}),Q.count=oe,this.scene.add(q,Q),this.mirrorHide.push(q,Q),this.isoHide.push(q,Q);const me=Ze.details.trees,Fe=new ft(new Ls(2.7,2),new Xe({color:16777215,roughness:1,flatShading:!0}),me.length),Ye=new ft(new Ls(1.8,2),new Xe({color:16777215,roughness:1,flatShading:!0}),me.length),je=new ft(new Bt(.2,.34,4.2,7),new Xe({color:4864038,roughness:1}),me.length),$e=[2382899,3042106,1919532,3832386,7035434].map(Z=>new Ne(Z));me.forEach(([Z,X],W)=>{const ge=.85+N(W+3)*.55,ve=new wn().setFromEuler(new Xt(0,N(W)*6.3,0));I.compose(new D(Z,6.1*ge,-X),ve,new D(ge,ge*1.12,ge)),Fe.setMatrixAt(W,I),Fe.setColorAt(W,$e[Math.floor(N(W+9)*$e.length)]),I.compose(new D(Z+(N(W+5)-.5)*1.6,8*ge,-X+(N(W+6)-.5)*1.6),ve,new D(ge,ge,ge)),Ye.setMatrixAt(W,I),Ye.setColorAt(W,$e[Math.floor(N(W+21)*$e.length)]),I.makeTranslation(Z,2.1,-X),je.setMatrixAt(W,I)}),Fe.castShadow=!0,this.scene.add(Fe,Ye,je);const K=Ze.details.lamps,ae=new ft(new Bt(.14,.18,8.5,6),new Xe({color:2896184,metalness:.7,roughness:.4}),K.length),Ee=new ft(new Zn(.55,12,10),new Xe({color:16769704,emissive:16761707,emissiveIntensity:3.4}),K.length),Ue=new ft(new nn(11,24),new nt({color:16760430,transparent:!0,opacity:.14,depthWrite:!1}),K.length);K.forEach(([Z,X],W)=>{I.makeTranslation(Z,4.25,-X),ae.setMatrixAt(W,I),I.makeTranslation(Z,8.6,-X),Ee.setMatrixAt(W,I),I.makeRotationX(-Math.PI/2).setPosition(Z,.12,-X),Ue.setMatrixAt(W,I)}),this.scene.add(ae,Ee,Ue);const be=[16723592,2282478,16756768,8150271,3080104],et=Ze.details.pois.slice(0,46),ct=new ft(ot(5.5,1.5,.3),new nt({color:16777215}),et.length),U=new ft(new nn(9,20),new nt({color:16777215,transparent:!0,opacity:.1,depthWrite:!1}),et.length);{const Z=new lt,X=new wn,W=new Xt;et.forEach(([ge,ve],T)=>{X.setFromEuler(W.set(0,T*.7%Math.PI,0)),Z.compose(new D(ge,6.5+T%4,-ve),X,new D(1,1,1)),ct.setMatrixAt(T,Z),ct.setColorAt(T,new Ne(be[T%be.length])),X.setFromEuler(W.set(-Math.PI/2,0,0)),Z.compose(new D(ge,.13,-ve),X,new D(1,1,1)),U.setMatrixAt(T,Z),U.setColorAt(T,new Ne(be[T%be.length]))})}this.scene.add(ct,U),this.mirrorHide.push(ct,U),this.isoHide.push(ct,U),this.buildFurniture(d),this.buildProps(d),this.buildLandmarks();const re=new Re(new Bt(14,22,320,24,1,!0),new nt({color:3080074,transparent:!0,opacity:.34,side:Pt,depthWrite:!1,fog:!1,depthTest:!1}));re.position.y=150,re.renderOrder=998,re.name="beam",this.exitGroup.add(re);const se=new Re(new Bt(3.2,5,300,16,1,!0),new nt({color:14221289,transparent:!0,opacity:.5,side:Pt,depthWrite:!1,fog:!1,depthTest:!1}));se.position.y=150,se.renderOrder=998,se.name="beamCore",this.exitGroup.add(se);for(const[Z,X,W,ge]of[["ring1",9.5,.7,.6],["ring2",14,.55,.6]]){const ve=new Re(new Ei(X,W,10,44),new nt({color:3080074,transparent:!0,opacity:.95,fog:!1,depthTest:!1}));ve.rotation.x=Math.PI/2,ve.position.y=ge,ve.name=Z,ve.renderOrder=997,this.exitGroup.add(ve)}const ee=new Re(new el(4.2),new Xe({color:668441,emissive:3080074,emissiveIntensity:2.8}));ee.position.y=20,ee.name="gem",this.exitGroup.add(ee);const j=new Si(new Kn({map:Fc("EXIT","#04331a","#ffffff","#2eff8a"),transparent:!0,depthTest:!1,fog:!1}));j.scale.set(118,47,1),j.position.y=132,j.name="exitLabel",j.renderOrder=999,this.exitGroup.add(j),this.scene.add(this.exitGroup)}buildFurniture(e){const t=new lt,n=new wn,s=new Xt,r=new D(1,1,1),o=(b,R,I,N,F,B=0)=>{n.setFromEuler(s.set(0,B,0)),t.compose(new D(I,N,F),n,r),b.setMatrixAt(R,t)},a=[],c=[],l=[];let h=7;const u=()=>(h=h*16807%2147483647,h/2147483647);for(const b of Ze.edges){const R=St.get(b.from),I=St.get(b.to),N=e(b.roadClass),F=Math.hypot(I.x-R.x,I.y-R.y),B=(I.x-R.x)/F,q=(I.y-R.y)/F;for(const[k,Q,oe,me]of[[R.x,R.y,B,q],[I.x,I.y,-B,-q]]){const Fe=k+oe*14.5,Ye=Q+me*14.5;for(let je=-2;je<=2;je++){const $e=-me,K=oe;a.push(ji(Ot(Fe+$e*(je*(N/5.4)-N/11),Ye+K*(je*(N/5.4)-N/11)),Ot(Fe+$e*(je*(N/5.4)+N/11),Ye+K*(je*(N/5.4)+N/11)),2.6,.11))}}for(let k=30;k<F-24;k+=56){const Q=Math.floor(k/56)%2===0?1:-1;c.push({x:R.x+B*k-q*Q*(N/2+2.6),y:R.y+q*k+B*Q*(N/2+2.6),ang:Math.atan2(q,B)})}for(let k=24;k<F-20;k+=47){if(u()<.45)continue;const Q=u()>.5?1:-1;l.push({x:R.x+B*k-q*Q*(N/2+3.4),y:R.y+q*k+B*Q*(N/2+3.4),ang:Math.atan2(q,B)})}}const f=new Re(_n(a),new nt({color:15265266,transparent:!0,opacity:.5,side:Pt}));this.scene.add(f);const p=new Xe({color:2896184,metalness:.7,roughness:.4}),g=new ft(Wt(.13,.18,8.6,6),p,c.length),x=new ft(ot(3.4,.14,.14),p,c.length),m=new ft(new Zn(.62,10,8),new Xe({color:16769704,emissive:16761707,emissiveIntensity:3.2}),c.length),d=new ft(new nn(10,20),new nt({color:16760430,transparent:!0,opacity:.12,depthWrite:!1}),c.length);c.forEach((b,R)=>{o(g,R,b.x,4.3,-b.y);const I=Math.cos(b.ang+Math.PI/2),N=Math.sin(b.ang+Math.PI/2),F=I*-b.x+N*-b.y>0?1:-1;o(x,R,b.x+I*F*1.6,8.55,-(b.y+N*F*1.6),-b.ang-Math.PI/2),o(m,R,b.x+I*F*3.2,8.45,-(b.y+N*F*3.2)),n.setFromEuler(s.set(-Math.PI/2,0,0)),t.compose(new D(b.x+I*F*3.2,.12,-(b.y+N*F*3.2)),n,r),d.setMatrixAt(R,t)}),this.scene.add(g,x,m,d),this.lampPts=c;const _=Ze.details.signals,E=new ft(Wt(.12,.16,6.4,6),p,_.length),v=new ft(at(.55,1.5,.55,.08),st.trim,_.length);this.signalLights=new ft(new Zn(.19,10,8),new nt({color:16777215}),_.length*3),_.forEach(([b,R],I)=>{const N=b,F=R;o(E,I,N,3.2,-F),o(v,I,N,6.6,-F,I*.9);for(let B=0;B<3;B++)o(this.signalLights,I*3+B,N+Math.sin(I*.9)*.3,7.05-B*.45,-F-Math.cos(I*.9)*.3)}),this.scene.add(E,v,this.signalLights);const C=new ft(at(2.6,.55,.08,.03),new Xe({color:16777215,roughness:.5}),Ze.nodes.length),P=new ft(Wt(.07,.09,3.4,6),p,Ze.nodes.length),A=new ft(Wt(.16,.18,.95,8),new Xe({color:3752268,metalness:.6,roughness:.4,emissive:16766826,emissiveIntensity:.25}),Ze.nodes.length*4),L=[new Ne(1332013),new Ne(1981023),new Ne(15265266)];Ze.nodes.forEach((b,R)=>{const I=11+R%3,N=11-R%4;o(P,R,b.x+I,1.7,-(b.y+N)),o(C,R,b.x+I,3.3,-(b.y+N),R*.65),C.setColorAt(R,L[R%3]);for(let F=0;F<4;F++){const B=F/4*Math.PI*2+.4;o(A,R*4+F,b.x+Math.cos(B)*12.5,.48,-(b.y+Math.sin(B)*12.5))}}),this.scene.add(C,P,A);const y=new ft(at(2.6,.75,1.1,.08),new Xe({color:4866616,roughness:.9}),l.length),M=new ft(new Ls(.85,1),new Xe({color:2779962,roughness:1}),l.length);l.forEach((b,R)=>{o(y,R,b.x,.38,-b.y,-b.ang),o(M,R,b.x,1.05,-b.y,R*1.3)}),M.castShadow=!0,this.scene.add(y,M)}buildProps(e){const t=new lt,n=new wn,s=new Xt,r=new D(1,1,1);let o=20261231;const a=()=>(o=o*16807%2147483647,o/2147483647),c=(R,I,N,F,B,q)=>{n.setFromEuler(s.set(0,q,0)),t.compose(new D(N,B,-F),n,r),R.setMatrixAt(I,t)},l=_n([at(4.75,.55,1.9,.16).clone().translate(0,.54,0),at(4.4,.3,1.82,.14).clone().translate(-.05,.86,0),at(1.6,.16,1.68,.07).clone().translate(1.55,.98,0)]),h=_n([at(2.35,.54,1.64,.18).clone().translate(-.35,1.27,0)]),u=_n([1.55,-1.55].flatMap(R=>[.92,-.92].map(I=>Wt(.39,.39,.28,16).clone().rotateX(Math.PI/2).translate(R,.39,I)))),f=[];for(const R of Ze.edges){const I=St.get(R.from),N=St.get(R.to),F=e(R.roadClass),B=Math.hypot(N.x-I.x,N.y-I.y),q=(N.x-I.x)/B,k=(N.y-I.y)/B;for(let Q=30;Q<B-28;Q+=12.5+a()*16){if(a()<.42)continue;const oe=a()>.5?1:-1,me=F/2-1.55;if(f.push({x:I.x+q*Q-k*oe*me,y:I.y+k*Q+q*oe*me,heading:Math.atan2(k,q)+(oe>0?0:Math.PI)}),f.length>=170)break}if(f.length>=170)break}const p=new ft(l,new ns({color:16777215,metalness:.42,roughness:.26,clearcoat:1,clearcoatRoughness:.16,envMapIntensity:1.25}),f.length),g=new ft(h,st.glass,f.length),x=new ft(u,st.tyre,f.length),m=[12107462,3030354,7219754,2573365,5002334,8020536,2303532,9081500,3756142,6172485].map(R=>new Ne(R));f.forEach((R,I)=>{c(p,I,R.x,R.y,0,R.heading),c(g,I,R.x,R.y,0,R.heading),c(x,I,R.x,R.y,0,R.heading),p.setColorAt(I,m[Math.floor(a()*m.length)])}),p.castShadow=!0,this.scene.add(p,g,x);const d=_n([Wt(.17,.21,.72,10).clone().translate(0,.36,0),new Zn(.19,10,8).translate(0,.78,0),Wt(.09,.09,.5,8).clone().rotateZ(Math.PI/2).translate(0,.55,0)]),_=new ft(d,new Xe({color:11739931,roughness:.5,envMapIntensity:.7}),Ze.nodes.length),E=new ft(at(.58,.85,.52,.05),new Xe({color:16777215,roughness:.55,envMapIntensity:.6}),Ze.nodes.length),v=[1920728,12131356,947344,14251782,3621201].map(R=>new Ne(R));Ze.nodes.forEach((R,I)=>{c(_,I,R.x+12.5,R.y-12.5,0,I*1.1),c(E,I,R.x-12.5,R.y+12.5,.43,I*.8),E.setColorAt(I,v[I%v.length])}),this.scene.add(_,E);const C=[["CAFE","#ff2e88"],["BAR","#22d3ee"],["HOTEL","#ffb020"],["DINER","#2effa8"],["24H","#7c5cff"],["PARK","#ffd76a"]],P=Ze.details.pois;C.forEach(([R,I],N)=>{const F=Ct(96,320,k=>{k.fillStyle="#0a0d14",k.fillRect(0,0,96,320),k.strokeStyle=I,k.lineWidth=6,k.strokeRect(5,5,86,310),k.fillStyle=I,k.font="900 52px Arial",k.textAlign="center",R.split("").forEach((Q,oe)=>k.fillText(Q,48,62+oe*56))}),B=P.filter((k,Q)=>Q%C.length===N).slice(0,12),q=new ft(new Zt(1.55,5.2),new nt({map:F,side:Pt,fog:!1}),B.length);B.forEach(([k,Q],oe)=>c(q,oe,k,Q,6.4,a()*Math.PI)),this.scene.add(q),this.mirrorHide.push(q)});const A=new Gr(4.6,8.4,18,1,!0),L=new ft(A,new nt({color:16761707,transparent:!0,opacity:.055,blending:xn,depthWrite:!1,side:Pt}),this.lampPts.length);L.material.opacity=.09;const y=Ct(64,256,R=>{const I=R.createLinearGradient(0,0,0,256);I.addColorStop(0,"rgba(255,255,255,0.9)"),I.addColorStop(1,"rgba(255,255,255,0)"),R.fillStyle=I,R.fillRect(0,0,64,256);const N=R.createLinearGradient(0,0,64,0);N.addColorStop(0,"rgba(0,0,0,1)"),N.addColorStop(.5,"rgba(0,0,0,0)"),N.addColorStop(1,"rgba(0,0,0,1)"),R.globalCompositeOperation="destination-out",R.fillStyle=N,R.fillRect(0,0,64,256)}),M=new ft(new Zt(3.2,23),new nt({map:y,color:16760430,transparent:!0,opacity:.48,blending:xn,depthWrite:!1}),this.lampPts.length*2);this.lampPts.forEach((R,I)=>{c(L,I,R.x,R.y,4.3,0);for(const N of[0,1]){const F=R.ang+N*Math.PI,B=R.x+Math.cos(F)*8,q=R.y+Math.sin(F)*8;n.setFromEuler(s.set(-Math.PI/2,0,-F+Math.PI/2)),t.compose(new D(B,.13,-q),n,r),M.setMatrixAt(I*2+N,t)}}),L.renderOrder=3,M.renderOrder=4,this.scene.add(L,M),this.fxObjects.push(L,M),this.mirrorHide.push(L,M),En??(En=Is());const b=Ze.bounds;for(let R=0;R<14;R++){const I=new Si(new Kn({map:En,color:9413576,transparent:!0,opacity:.05+a()*.06,depthWrite:!1}));I.position.set(b.minX+a()*(b.maxX-b.minX),10+a()*26,-(b.minY+a()*(b.maxY-b.minY))),I.scale.set(190+a()*170,42+a()*34,1),this.scene.add(I),this.fogSprites.push(I),this.fxObjects.push(I),this.mirrorHide.push(I)}}updateSignals(e){if(!this.signalLights)return;const t=Math.floor(e*2);if(t===this.signalAt)return;this.signalAt=t;const n=[new Ne(16722474),new Ne(16756768),new Ne(3080074)],s=[new Ne(3804429),new Ne(3811848),new Ne(866844)],r=this.signalLights.count/3;for(let o=0;o<r;o++){const a=(e+o*3.7)%14,c=a<6?2:a<7.2?1:0;for(let l=0;l<3;l++)this.signalLights.setColorAt(o*3+l,l===c?n[l]:s[l])}this.signalLights.instanceColor&&(this.signalLights.instanceColor.needsUpdate=!0)}buildLandmarks(){const e=new zt,t=new Xe({color:14212578,metalness:.6,roughness:.4});for(let f=0;f<3;f++){const p=new Re(new Bt(1.6,3.2,150,8),t),g=f/3*Math.PI*2;p.position.set(Math.cos(g)*13,72,Math.sin(g)*13),p.rotation.z=Math.cos(g)*.17,p.rotation.x=-Math.sin(g)*.17,e.add(p)}const n=new Re(new Bt(34,15,13,48),new Xe({color:15262420,emissive:16761707,emissiveIntensity:.35,metalness:.4,roughness:.4}));n.position.y=158,e.add(n);const s=new Re(new Bt(33.4,30,5.5,48,1,!0),new Xe({color:16767372,emissive:16760430,emissiveIntensity:1.6,map:Ct(512,32,f=>{f.fillStyle="#ffd98c",f.fillRect(0,0,512,32),f.fillStyle="rgba(60,40,20,0.85)";for(let p=0;p<512;p+=16)f.fillRect(p,0,3,32)})}));s.position.y=156,e.add(s),En??(En=Is());const r=new Si(new Kn({map:En,color:16728128,transparent:!0,opacity:.9,blending:xn,depthWrite:!1}));r.position.y=200,r.scale.setScalar(26),e.add(r);const o=new Re(new Bt(.5,1.4,34,8),t);o.position.y=181,e.add(o),e.position.set(-540,0,-640),e.scale.setScalar(1.25),this.scene.add(e),this.isoHide.push(e);const a=new zt,c=new Re(new Ei(30,1.1,8,48),new Xe({color:2240580,emissive:6737151,emissiveIntensity:1.1}));a.add(c);for(let f=0;f<12;f++){const p=f/12*Math.PI*2,g=new Re(new Zn(2.4,10,8),new Xe({color:14674418,emissive:16767372,emissiveIntensity:.8}));g.position.set(Math.cos(p)*30,Math.sin(p)*30,0),a.add(g)}a.position.set(-560,36,140),a.rotation.y=.5,this.scene.add(a);const l=new Xe({color:2305863,roughness:1}),h=new ft(ot(56,1,56),l,42);{const f=new lt;for(let p=0;p<42;p++){const g=p/42*Math.PI*2,x=1250+p%5*130,m=70+p*37%150;f.makeScale(1,m,1).setPosition(Math.cos(g)*x,m/2,Math.sin(g)*x),h.setMatrixAt(p,f)}}this.scene.add(h),this.mirrorHide.push(h),this.isoHide.push(h);const u=new Re(new Gr(620,300,40),new Xe({color:10335444,roughness:1}));u.position.set(1500,60,1900),this.scene.add(u),this.isoHide.push(u)}ensureActors(e){for(;this.policeCars.length<e.police.length;){const n=Oc(1382429,{police:!0}),s=new nn(Ke.coneRange,28,-.62,Ke.coneHalfAngle*2),r=new Re(s,new nt({color:16756768,transparent:!0,opacity:.13,depthWrite:!1,side:Pt}));s.rotateX(-Math.PI/2),this.scene.add(n,r),this.policeCars.push(n),this.cones.push(r)}const t=[12633806,3362926,8007214,3038798,5594987,9071931,3882890];for(;this.trafficCars.length<e.traffic.length;){const n=this.trafficCars.length,s=p1(t[n%t.length],n%5);s.scale.setScalar(.96),this.scene.add(s),this.trafficCars.push(s)}}place(e,t,n,s,r=0){const o=t-Math.sin(s)*r,a=n+Math.cos(s)*r;e.position.set(o,0,-a),e.rotation.y=s}render(e,t){this.ensureActors(e);const n=e.player;this.playerCar.scale.setScalar(this.camMode==="iso"?3.05:1),this.place(this.playerCar,n.x,n.y,n.heading,0),this.playerRing.visible=e.phase==="playing",this.playerRing.position.set(n.x,.35,-n.y),this.playerRing.rotation.y=n.heading,this.playerRing.scale.setScalar((this.camMode==="iso"?1:.55)*(1+Math.sin(e.time*6)*.06));for(const y of this.isoHide)y.visible=this.camMode!=="iso";this.skyMesh.visible=this.camMode!=="iso";const s=this.playerCar.userData.shell,r=t>0?(n.speed-this.prevSpeed)/t:0;this.prevSpeed=n.speed,s.rotation.x+=(e.steerAngle*.09-e.drift*.05-s.rotation.x)*Math.min(1,t*8),s.rotation.z+=(Math.max(-.045,Math.min(.045,-r*.0022))-s.rotation.z)*Math.min(1,t*6),Oo(this.playerCar,n.speed,t,-e.steerAngle*.42),e.police.forEach((y,M)=>{const b=this.policeCars[M],R=this.cones[M],I=Math.hypot(n.x-y.x,n.y-y.y),N=I<Ke.sirenRadius;b.visible=N,b.scale.setScalar(this.camMode==="iso"?2.6:1),R.visible=N&&I<165&&e.phase==="playing",this.place(b,y.x,y.y,y.heading,2.2),R.position.set(y.x,.16,-y.y),R.rotation.y=y.heading,R.material.color.set(y.sees?16726072:16756768),R.material.opacity=y.sees?.2:.11;const F=Math.sin(e.time*14+M*2)>0,B=y.mode==="chase"||y.mode==="follow",q=b.userData.red,k=b.userData.blue;q.material.color.set(B?F?16722474:12719124:7999504),k.material.color.set(B?F?1325250:2776319:1055354);const Q=b.userData.glow;Q.material.color.set(F?16719904:2250239),Q.material.opacity=B?.42:.1,Q.scale.setScalar(this.camMode==="iso"?.5:1);const oe=b.userData.redGlow,me=b.userData.blueGlow;oe.material.opacity=B?F?.55:.3:.05,me.material.opacity=B?F?.3:.55:.05,oe.scale.setScalar(B&&F?5.4:3.4),me.scale.setScalar(B&&!F?5.4:3.4),Oo(b,y.speed,t)}),e.traffic.forEach((y,M)=>{const b=this.trafficCars[M];b.visible=Math.hypot(n.x-y.x,n.y-y.y)<105,b.scale.setScalar(this.camMode==="iso"?2.05:.96),b.visible&&(this.place(b,y.x,y.y,y.heading,y.lane*4.4),Oo(b,y.speed,t))});const o=St.get(e.exitId);this.exitGroup.position.set(o.x,0,-o.y),this.exitGroup.scale.setScalar(this.camMode==="iso"&&e.phase==="playing"?.42:1);const a=e.spotted||e.searching;this.exitGroup.visible=!0,this.exitGroup.traverse(y=>{const M=y.material;M&&"emissive"in M&&M.emissive.set(a?16726072:3080074),M&&y.name!=="gem"&&"color"in M&&M.transparent&&M.color.set(a?16726072:3080074)});const c=this.exitGroup.getObjectByName("gem");c&&(c.rotation.y+=t*2.2,c.position.y=20+Math.sin(e.time*2.4)*1.8);const l=e.time*.9%1;for(const[y,M]of[["ring1",0],["ring2",.5]]){const b=this.exitGroup.getObjectByName(y);if(!b)continue;const R=(l+M)%1;b.scale.setScalar(1+R*1.15),b.material.opacity=.95*(1-R*.75),b.material.color.set(a?16726072:3080074)}const h=this.exitGroup.getObjectByName("beam").material;h.color.set(a?16726072:3080074),h.opacity=.3+Math.sin(e.time*5)*.08;const u=this.exitGroup.getObjectByName("exitLabel");u.visible=!(this.camMode==="iso"&&e.phase==="playing"),u.position.y=132+Math.sin(e.time*2)*5,u.material.color.set(a?16751258:16777215);const f=e.phase==="playing"?Hc(e):null,p=e.phase==="playing"?Ur(e):[],g=p.length>1?p[1]:null,x=f?f.dist:999,m=(e.spotted,1368264);if(this.guideChevrons.forEach((y,M)=>{const b=15+M*14;if(y.visible=e.phase==="playing"&&b<x+30,!y.visible)return;let I=(f?f.angle:n.heading)-n.heading;I=Math.atan2(Math.sin(I),Math.cos(I)),I=Math.max(-1.2,Math.min(1.2,I));const N=(M+1)/6,F=Math.sin(I)*N*N*16;y.scale.setScalar(1.85),y.position.set(n.x+Math.cos(n.heading)*b-Math.sin(n.heading)*F,.22,-(n.y+Math.sin(n.heading)*b+Math.cos(n.heading)*F)),y.rotation.y=n.heading+I*N;const B=y.material;B.color.set(m),B.opacity=.6+.38*Math.max(0,Math.sin(e.time*6-M*.9))}),this.junctionArrow.visible=e.phase==="playing"&&g!==null&&x<190,this.junctionArrow.visible&&g&&f){this.junctionArrow.position.set(g.x,2.2+Math.sin(e.time*5)*.4,-g.y),this.junctionArrow.rotation.y=f.angle;const y=this.junctionArrow.material;y.color.set(m),y.opacity=.78+Math.sin(e.time*6)*.22}if(e.drift>.15||e.phase==="playing"&&n.speed>21){for(let y=0;y<6;y++){const M=Math.floor(Math.random()*240)*3;this.smokeData[M]=n.x-Math.cos(n.heading)*3+(Math.random()-.5)*2,this.smokeData[M+1]=.7+Math.random(),this.smokeData[M+2]=-n.y+Math.sin(n.heading)*3+(Math.random()-.5)*2}this.smoke.geometry.getAttribute("position").needsUpdate=!0}if(this.smoke.material.opacity=Math.max(e.drift*.45,e.phase==="playing"?Math.min(.3,Math.max(0,(n.speed-21)/70)):0),this.smoke.material.color.set(e.drift>.3?14212582:11519198),this.smoke.visible=this.smoke.material.opacity>.02,this.playerPin.visible=e.phase==="intro"&&this.introT<.78,this.playerPin.visible){this.playerPin.position.set(n.x,0,-n.y);const y=1+Math.sin(e.time*7)*.18;this.playerPin.scale.set(y,1,y);const M=this.playerPin.getObjectByName("youLabel"),b=Math.max(.12,1-this.introT*1.15);M.scale.set(112*b,45*b,1),M.material.opacity=Math.min(1,b*1.6)}if(this.routeLine.visible=e.phase==="intro",this.introDim.visible=e.phase==="intro"&&this.introT<.82,this.routeLine.visible){const y=`${e.exitId}:${e.player.to}`;if(y!==this.routeKey){this.routeKey=y,this.routeLine.clear();const M=Ur(e).map(N=>new D(N.x,36,-N.y)),b=new nt({color:16761370,depthTest:!1,fog:!1,transparent:!0,opacity:.95}),R=new nt({color:16777215,depthTest:!1,fog:!1,transparent:!0,opacity:.95}),I=new D(0,1,0);for(let N=0;N+1<M.length;N++){const F=M[N],B=M[N+1],q=F.distanceTo(B);for(let k=14;k<q-8;k+=52){const Q=Math.min(34,q-k),oe=new Re(new Bt(6.4,6.4,Q,8),b);oe.position.lerpVectors(F,B,(k+Q/2)/q),oe.quaternion.setFromUnitVectors(I,B.clone().sub(F).normalize()),oe.renderOrder=995;const me=new Re(new Bt(2.8,2.8,Q,8),R);me.position.copy(oe.position),me.quaternion.copy(oe.quaternion),me.renderOrder=996,this.routeLine.add(oe,me)}}}}const d=146,_=(y,M,b)=>this.frameIso(y,M,b);if(e.phase==="intro"){this.hemi.intensity=1.9,this.introT=Math.min(1,this.introT+t/Ke.introZoomSec);const y=this.introT,M=Math.max(0,Math.min(1,(y-.5)/.5)),b=1-(1-M)*(1-M),R=St.get(e.exitId),I=(n.x+R.x)/2,N=(n.y+R.y)/2,F=R.x-n.x,B=R.y-n.y,q=Math.hypot(F,B),k=Math.abs(F+B)/Math.SQRT2,Q=Math.abs(-F+B)/Math.SQRT2*.58+190,oe=Math.max(430,k/(innerWidth/innerHeight)*.74,Q*.7),me=I+(n.x-I)*b,Fe=N+(n.y-N)*b,Ye=oe+(d-oe)*b;if(this.camMode==="iso")_(me,Fe,Ye);else{const je=Ot(I,N-q*.14,Math.max(620,Math.min(1040,q*1.02))),$e=Ot(n.x-Math.cos(n.heading)*Ke.cameraBack,n.y-Math.sin(n.heading)*Ke.cameraBack,Ke.cameraHeight);this.chaseCam.position.lerpVectors(je,$e,b),this.chaseCam.fov=66,this.chaseCam.updateProjectionMatrix(),this.chaseCam.lookAt(Ot(me,Fe,0))}this.camHeading=n.heading}else if(this.camMode==="iso"){this.hemi.intensity=1.5;const y=du(n.heading,n.speed,this.viewH,innerWidth/innerHeight),M=n.x+Math.cos(n.heading)*y,b=n.y+Math.sin(n.heading)*y,R=d+Math.min(26,n.speed*.55);this.viewH+=(R-this.viewH)*Math.min(1,t*2.2),_(M,b,this.viewH),this.camHeading=n.heading}else{this.hemi.intensity=1.5;let y=n.heading-this.camHeading;y=Math.atan2(Math.sin(y),Math.cos(y)),this.camHeading+=y*Math.min(1,t*5.5);const M=e.police.reduce((oe,me)=>Math.hypot(n.x-me.x,n.y-me.y)<Math.hypot(n.x-oe.x,n.y-oe.y)?me:oe,e.police[0]),b=Math.hypot(n.x-M.x,n.y-M.y),I=(M.x-n.x)*Math.cos(n.heading)+(M.y-n.y)*Math.sin(n.heading)<0&&b<55&&(M.mode==="chase"||M.mode==="follow")?Math.min(7,(55-b)*.16):0;this.camBackSmooth+=(Ke.cameraBack+n.speed*.07+I-this.camBackSmooth)*Math.min(1,t*3);const N=this.camBackSmooth,F=Ke.cameraHeight-Math.min(1.1,n.speed*.028)+I*.35,B=n.speed>24?Math.sin(e.time*31)*.045*(n.speed/37):0,q=n.x-Math.cos(this.camHeading)*N,k=n.y-Math.sin(this.camHeading)*N;this.chaseCam.position.set(q,F+B,-k),this.chaseCam.lookAt(Ot(n.x+Math.cos(this.camHeading)*Ke.cameraAhead,n.y+Math.sin(this.camHeading)*Ke.cameraAhead,2)),this.chaseCam.rotateZ(e.steerAngle*.03+e.drift*.02);const Q=62+Math.min(19,n.speed*.52);Math.abs(this.chaseCam.fov-Q)>.1&&(this.chaseCam.fov=Q,this.chaseCam.updateProjectionMatrix()),this.skyMesh.position.set(n.x,0,-n.y)}if(this.sun.position.set(n.x-560,330,-n.y+300),this.sun.target.position.set(n.x,0,-n.y),this.streaks.position.copy(this.camera.position),this.streaks.rotation.y=this.camHeading,this.streaks.material.opacity=e.phase==="playing"&&this.effectsOn&&this.camMode==="chase"?Math.min(.27,Math.max(0,(n.speed-15)/52)):0,this.streaks.visible=this.streaks.material.opacity>.01,e.phase==="playing"&&n.speed>15){const y=this.streaks.geometry.getAttribute("position"),M=y.array,b=n.speed*2.1*t,R=2.2+n.speed*.22;for(let I=0;I<M.length;I+=6)M[I+2]+=b,M[I+5]=M[I+2]+R,M[I+2]>58&&(M[I+2]=-58,M[I+5]=-58+R);y.needsUpdate=!0}for(const y of this.fogSprites)y.visible=this.effectsOn&&e.phase==="playing"&&this.camMode==="chase";if(this.effectsOn)for(const y of this.fogSprites)y.position.x+=t*2.2,y.position.x>Ze.bounds.maxX+220&&(y.position.x=Ze.bounds.minX-220);this.updateOcclusion(e);const E=e.police.reduce((y,M)=>Math.hypot(n.x-M.x,n.y-M.y)<Math.hypot(n.x-y.x,n.y-y.y)?M:y,e.police[0]),v=Math.hypot(n.x-E.x,n.y-E.y),C=e.spotted||E.mode==="chase"||E.mode==="follow",P=Math.sin(e.time*22)>0,A=this.policeWash.material;A.color.set(P?16719904:2250239),A.opacity=C?Math.max(.01,.05*(1-v/160)):0,this.policeWash.visible=A.opacity>.005,this.policeWash.position.set(n.x,.14,-n.y);const L=C&&v<Ke.sirenRadius?Math.max(0,1-v/170):0;this.policeLight.intensity=P?42*L:8*L,this.policeLight2.intensity=P?8*L:42*L,this.policeLight.position.set(E.x,5,-E.y),this.policeLight2.position.set(E.x,5,-E.y),this.frame++,e.phase==="playing"&&this.frame%4===0&&(this.renderer.shadowMap.needsUpdate=!0),this.updateSignals(e.time),this.renderer.render(this.scene,this.camera),this.drawCalls=this.renderer.info.render.calls,this.mirrorEnabled&&this.mirrorVisible&&e.phase==="playing"&&this.renderMirror(e)}renderMirror(e){const t=e.player,n=this.mirrorRect,s=Math.cos(t.heading),r=Math.sin(t.heading),o=Xc(t,e.police),a=e.police[o.index],c=vl(o.dist);this.mirrorInfo={dist:o.dist,scale:c.scale,fovDeg:c.fovDeg,estHeightPx:c.estHeightPx,estWidthPx:c.estWidthPx,index:o.index},this.mirrorCam.aspect=n.w/n.h,this.mirrorCam.fov=c.fovDeg,this.mirrorCam.updateProjectionMatrix();let l=t.x-s*42,h=t.y-r*42;if(this.mirrorCam.position.set(t.x+s*.5,6.5,-(t.y+r*.5)),o.behind>-30&&o.dist<220){const x=a.x-Math.sin(a.heading)*2.2,m=a.y+Math.cos(a.heading)*2.2;l=x,h=m,this.mirrorCam.position.set(t.x+(x-t.x)*c.camFrac,7,-(t.y+(m-t.y)*c.camFrac))}this.mirrorCam.lookAt(l,1.6,-h),e.police.forEach((x,m)=>{const d=this.policeCars[m];d!=null&&d.visible&&d.scale.setScalar(vl(Math.hypot(t.x-x.x,t.y-x.y)).scale)}),this.hemi.intensity=2.1;const u=[this.policeLight.intensity,this.policeLight2.intensity];this.policeLight.intensity=0,this.policeLight2.intensity=0;const f=this.policeWash.visible;this.policeWash.visible=!1;const p=[];for(const x of[...this.mirrorHide,this.playerCar,this.playerRing,this.streaks,this.smoke,this.exitGroup,...this.cones])x.visible&&(x.visible=!1,p.push(x));const g=innerHeight-(n.y+n.h);this.renderer.toneMappingExposure=1.5,this.renderer.setScissorTest(!0),this.renderer.setScissor(n.x,g,n.w,n.h),this.renderer.setViewport(n.x,g,n.w,n.h),this.renderer.render(this.scene,this.mirrorCam),this.renderer.setScissorTest(!1),this.renderer.toneMappingExposure=1.36,this.renderer.setViewport(0,0,innerWidth,innerHeight);for(const x of p)x.visible=!0;for(const x of this.policeCars)x.scale.setScalar(this.camMode==="iso"?2.6:1);this.hemi.intensity=1.3,this.policeLight.intensity=u[0],this.policeLight2.intensity=u[1],this.policeWash.visible=f}updateOcclusion(e){const t=e.player,n=t.x+150,s=t.y-150,r=t.x,o=t.y;for(const a of this.buildingMeshes){const c=Math.max(a.minX-t.x,0,t.x-a.maxX),l=Math.max(a.minY-t.y,0,t.y-a.maxY),h=Math.hypot(c,l);if(a.mesh.visible=e.phase==="intro"&&!this.homeOcclude||h<158,!a.mesh.visible)continue;let u=!1;if(a.height>9&&(e.phase==="playing"||this.homeOcclude)){const p=r-n,g=o-s;let x=0,m=1.05;const d=(v,C,P,A)=>{if(Math.abs(C)<1e-9)return v>=P&&v<=A;let L=(P-v)/C,y=(A-v)/C;return L>y&&([L,y]=[y,L]),x=Math.max(x,L),m=Math.min(m,y),x<=m};u=d(n,p,a.minX-72,a.maxX+72)&&d(s,g,a.minY-72,a.maxY+72)&&h<155;const _=(a.minX+a.maxX)/2,E=(a.minY+a.maxY)/2;h<150&&_>t.x-46&&E<t.y+46&&(u=!0),t.x>a.minX-20&&t.x<a.maxX+20&&t.y>a.minY-20&&t.y<a.maxY+20&&(u=!0)}const f=u?.13:1;for(const p of a.mats)Math.abs(p.opacity-f)>.01&&(p.opacity=f,p.transparent=u,p.depthWrite=!u,p.needsUpdate=!0)}}pinScreen(e){const t=(s,r,o)=>{const a=new D(s,o,-r).project(this.camera);return{x:(a.x*.5+.5)*innerWidth,y:(-a.y*.5+.5)*innerHeight}},n=St.get(e.exitId);return{you:t(e.player.x,e.player.y,30),exit:t(n.x,n.y,60)}}frameIso(e,t,n){const s=innerWidth/innerHeight,r=this.isoCam;r.left=-n*s/2,r.right=n*s/2,r.top=n/2,r.bottom=-n/2,r.updateProjectionMatrix();const o=900;r.position.set(e+o,o,-t+o),r.lookAt(e,0,-t),this.skyMesh&&this.skyMesh.position.set(e,0,-t)}setPixelRatio(e){this.renderer.setPixelRatio(e),this.resize()}resize(){const e=innerWidth,t=innerHeight;this.renderer.setSize(e,t,!1),this.chaseCam.aspect=e/t,this.chaseCam.updateProjectionMatrix();const n=e/t,s=this.viewH;this.isoCam.left=-s*n/2,this.isoCam.right=s*n/2,this.isoCam.top=s/2,this.isoCam.bottom=-s/2,this.isoCam.updateProjectionMatrix()}}const Ie=i=>document.getElementById(i),g1=Ie("game"),ze=new m1(g1);let bi=Math.min(4,Math.max(0,Number(localStorage.getItem("slipline3d-level")??0)||0)),ce=Gc(bi,Math.random),kn=!1,wi=!1,ni=!1,Qn=!1;ze.ensureActors(ce);{const i=ce.player,e=ce.police[0];e.x=i.x-Math.cos(i.heading)*27,e.y=i.y-Math.sin(i.heading)*27,e.heading=i.heading,e.mode="chase",e.sees=!0,ce.time=4}let Bc=0,zc="",un=null;function Nh(){if(!(navigator.webdriver||location.search.includes("noaudio"))){if(un){un.ctx.resume();return}try{const i=new AudioContext,e=i.createOscillator();e.type="sawtooth",e.frequency.value=55;const t=i.createOscillator();t.type="square",t.frequency.value=28;const n=i.createGain();n.gain.value=0;const s=i.createBiquadFilter();s.type="lowpass",s.frequency.value=520,e.connect(s),t.connect(s),s.connect(n).connect(i.destination),e.start(),t.start();const r=i.createBuffer(1,i.sampleRate,i.sampleRate),o=r.getChannelData(0);for(let f=0;f<o.length;f++)o[f]=Math.random()*2-1;const a=i.createBufferSource();a.buffer=r,a.loop=!0;const c=i.createBiquadFilter();c.type="bandpass",c.frequency.value=900;const l=i.createGain();l.gain.value=0,a.connect(c).connect(l).connect(i.destination),a.start();const h=i.createOscillator();h.type="triangle",h.frequency.value=760;const u=i.createGain();u.gain.value=0,h.connect(u).connect(i.destination),h.start(),un={ctx:i,engine:e,engine2:t,filter:s,engineGain:n,windGain:l,siren:h,sirenGain:u}}catch{un=null}}}function cs(){Nh(),ce=Gc(bi,Math.random),ce.auto=ni,ze.introT=0,kn=!0,wi=!1,Qn=!1,ze.homeOcclude=!1,Ie("home").classList.add("hidden"),Ie("result").classList.add("hidden"),Ie("hud").classList.remove("hidden")}Ie("startBtn").addEventListener("click",cs);Ie("retryBtn").addEventListener("click",cs);Ie("nextBtn").addEventListener("click",()=>{ce.phase==="escaped"&&(bi=Math.min(4,bi+1),localStorage.setItem("slipline3d-level",String(bi))),cs()});Ie("autoBtn").addEventListener("click",()=>{ni=!ni,Ie("autoBtn").textContent=`AUTO: ${ni?"ON":"OFF"}`});function Oa(){const i=Ie("mirrorFrame").getBoundingClientRect();ze.mirrorRect={x:i.x,y:i.y,w:i.width,h:i.height}}Ie("mirrorBtn").addEventListener("click",()=>{ze.mirrorEnabled=!ze.mirrorEnabled,Ie("mirrorBtn").style.opacity=ze.mirrorEnabled?"1":"0.45"});Ie("pauseBtn").addEventListener("click",()=>{wi=!wi,Ie("pauseBtn").textContent=wi?"▶":"❚❚"});const Vr=new Map,fn=new Set;let Fh=!1,Oh=!1;function hs(){if(ni)return;const i=new Set(Vr.values()),e=i.has("left")||fn.has("left"),t=i.has("right")||fn.has("right");ce.input.steer=e&&t?0:e?1:t?-1:0,ce.input.brake=Fh||fn.has("brake")||e&&t&&Vr.size>=2,ce.input.nitro=Oh||fn.has("nitro"),Ie("steerL").classList.toggle("on",e),Ie("steerR").classList.toggle("on",t),Ie("brakeBtn").classList.toggle("on",ce.input.brake),Ie("nitroBtn").classList.toggle("on",ce.input.nitro)}addEventListener("pointerdown",i=>{!kn||ce.phase!=="playing"||i.target.closest("button")||(Vr.set(i.pointerId,i.clientX<innerWidth/2?"left":"right"),hs())});for(const i of["pointerup","pointercancel"])addEventListener(i,e=>{Vr.delete(e.pointerId),hs()});for(const[i,e]of[["brakeBtn",t=>Fh=t],["nitroBtn",t=>Oh=t]]){const t=Ie(i);t.addEventListener("pointerdown",n=>{n.preventDefault(),e(!0),hs()});for(const n of["pointerup","pointercancel","pointerleave"])t.addEventListener(n,()=>{e(!1),hs()})}addEventListener("keydown",i=>{if(!kn){(i.key==="Enter"||i.key===" ")&&cs();return}const e=i.key.toLowerCase();if(e==="arrowleft"||e==="a")fn.add("left");else if(e==="arrowright"||e==="d")fn.add("right");else if(e===" ")fn.add("brake");else if(e==="shift")fn.add("nitro");else if(e==="p"||e==="escape")Ie("pauseBtn").click();else return;i.preventDefault(),hs()});addEventListener("keyup",i=>{const e=i.key.toLowerCase();e==="arrowleft"||e==="a"?fn.delete("left"):e==="arrowright"||e==="d"?fn.delete("right"):e===" "?fn.delete("brake"):e==="shift"&&fn.delete("nitro"),hs()});addEventListener("resize",()=>{ze.resize(),Oa()});document.addEventListener("visibilitychange",()=>{document.hidden&&kn&&(wi=!0)});function _1(i){const e=St.get(ce.exitId),t=Math.round(Math.hypot(e.x-ce.player.x,e.y-ce.player.y));Ie("levelPill").textContent=`SEATTLE L${bi+1}`;const n=Ie("statePill"),s=ce.spotted?"CHASE":ce.eye>.05?"SEEN":ce.searching?"SEARCHING":"CLEAR";n.textContent=`${s} · EXIT${Vc(ce)?" 🔒":""} ${t}m`,n.className=`pill ${ce.spotted?"chase":s==="CLEAR"?"clear":"seen"}`,Ie("eyeFill").style.width=`${ce.eye*100}%`,Ie("bustFill").style.width=`${ce.bust*100}%`,Ie("eyeLabel").textContent=`SPOTTED ${Math.round(ce.eye*100)}%`,Ie("bustLabel").textContent=`BUST ${Math.round(ce.bust*100)}%`;const r=ce.phase==="intro";n.style.display=r?"none":"",Ie("street").style.display=r?"none":"",document.querySelector(".meters").style.display=r||ce.eye<.02&&ce.bust<.02?"none":"";for(const v of["steerL","steerR","brakeBtn","nitroBtn"])Ie(v).style.display=ce.phase==="playing"?"block":"none";Ie("nitroFill").style.width=`${ce.nitro*100}%`,Ie("pauseBtn").style.display=r?"none":"",Ie("mirrorBtn").style.display=r?"none":"",Ie("speedo").style.display=r?"none":"",Ie("street").textContent=ce.player.street||"Seattle",Ie("speed").textContent=String(Math.round(ce.player.speed*3.6));const o=ce.phase==="playing"?Hc(ce):null,a=o?Math.round(o.dist):0,c=Ie("queue"),l=o?fu(ce.player.heading,o.angle,ze.camMode):null;o&&l&&a>24?(c.textContent=l.hold?`${a}m · HOLD ${l.hold.toUpperCase()} SIDE`:`${a}m · STRAIGHT`,c.dataset.deg=l.deg.toFixed(0),c.dataset.hold=l.hold??"none"):c.textContent="",c.className=l!=null&&l.hold&&a<70?"suggest warn":"suggest",c.style.display=c.textContent?"":"none";for(const[v,C]of[["steerL","left"],["steerR","right"]]){const P=Ie(v);P.classList.toggle("guide",(l==null?void 0:l.hold)===C&&a>24),P.classList.toggle("dim",!!(l!=null&&l.hold)&&l.hold!==C&&a>24)}const h=Ie("introExit");if(h.style.display=r?"block":"none",r){const v=Math.max(1,Math.ceil((1-ze.introT)*Ke.introZoomSec));h.textContent=`GET READY ${v} · EXIT ${t}m`}const u=ce.police.reduce((v,C)=>Math.hypot(ce.player.x-C.x,ce.player.y-C.y)<Math.hypot(ce.player.x-v.x,ce.player.y-v.y)?C:v,ce.police[0]),f=Math.round(Math.hypot(ce.player.x-u.x,ce.player.y-u.y)),p=Xc(ce.player,ce.police),g=Ie("mirrorFrame"),x=ce.phase==="playing"&&ze.mirrorEnabled&&p.behind>-30&&p.dist<150&&(ce.spotted||ce.searching||p.dist<120);g.style.display=x?"block":"none",ze.mirrorVisible=x,Oa();const m=ce.phase==="playing"&&ce.time<3.5&&!ni;for(const v of["holdL","holdR"])Ie(v).style.display=m?"flex":"none";const d=r?ze.pinScreen(ce):null;for(const[v,C]of[["youPin",d==null?void 0:d.you],["exitPin",d==null?void 0:d.exit]]){const P=Ie(v);P.style.display=C?"block":"none",C&&(P.style.left=`${Math.max(60,Math.min(innerWidth-60,C.x))}px`,P.style.top=`${Math.max(68,Math.min(innerHeight-104,C.y))}px`)}x&&(g.classList.toggle("threat",ce.spotted),Ie("mirrorTag").textContent=`🚔 ${Math.round(p.dist)}m`,Oa());const _=Ie("threat"),E=ce.phase==="playing"&&!x&&(ce.spotted||ce.searching||f<120);_.style.display=E?"block":"none",E&&(_.textContent=`🚔 ${f}m`),ce.message&&ce.message!==zc&&(zc=ce.message,Bc=i+1400,Ie("msg").textContent=ce.message),Ie("msg").style.opacity=i<Bc?"1":"0",Ie("wash").style.opacity=ce.spotted?String(.08+Math.sin(i/70)*.05):"0",Ie("vignette").style.opacity=String(.55+Math.min(.45,ce.player.speed/Ke.playerCruise*.45))}function x1(){Ie("resultTitle").textContent=ce.phase==="escaped"?"ESCAPED 🏁":"BUSTED 🚔",Ie("nextBtn").textContent=ce.phase==="escaped"?bi>=4?"PLAY AGAIN":"NEXT LEVEL":"TRY AGAIN",Ie("resultStats").innerHTML=`Score <b>${Math.round(ce.score)}</b> · Time ${ce.time.toFixed(1)}s<br>Spotted ×${ce.spottedCount} · Near misses ×${ce.nearMisses}<br>`+(ce.phase==="escaped"?"No citation issued.":"Seattle Police Department · King County"),Ie("result").classList.remove("hidden")}let Ba=performance.now(),Bo=0,kc=Ba,zo=!1;function Bh(i){requestAnimationFrame(Bh);const e=Math.min(.05,(i-Ba)/1e3);if(Ba=i,Bo++,i-kc>1e3&&(ze.fps=Bo,Bo=0,kc=i,location.search.includes("fps")&&(Ie("fps").textContent=`${ze.fps} fps`),kn&&!Qn&&ze.fps>=8&&ze.fps<27&&ze.effectsOn?ze.setEffects(!1):kn&&!Qn&&ze.fps>0&&ze.fps<24&&ze.renderer.getPixelRatio()>1?ze.setPixelRatio(Math.max(1,ze.renderer.getPixelRatio()-.25)):kn&&!Qn&&ze.fps>=6&&ze.fps<22&&ze.mirrorEnabled&&(ze.mirrorEnabled=!1,Ie("mirrorBtn").style.opacity="0.45")),!kn){ze.render(ce,0);const t=ce.player;if(ze.homeOcclude=!0,ze.playerRing.visible=!0,ze.camMode==="iso")ze.frameIso(t.x+16,t.y-16,112);else{const n=Math.sin(i/4200)*4;ze.chaseCam.position.set(t.x-Math.cos(t.heading)*19-Math.sin(t.heading)*n*.6,7.4,-(t.y-Math.sin(t.heading)*19+Math.cos(t.heading)*n*.6)),ze.chaseCam.lookAt(t.x+Math.cos(t.heading)*9,1.6,-(t.y+Math.sin(t.heading)*9))}ze.playerPin.visible=!1,ze.routeLine.visible=!1,ze.introDim.visible=!1,ze.updateOcclusion(ce),ze.renderer.render(ze.scene,ze.camera);return}if(wi||(Qn?ze.render(ce,0):ce.phase==="intro"?(ze.render(ce,e),ze.introT>=1&&(ce.phase="playing",ce.message="GO")):(au(ce),ru(ce,e,Math.random),ze.render(ce,e),(ce.phase==="escaped"||ce.phase==="busted")&&!zo&&(zo=!0,x1()),ce.phase==="playing"&&(zo=!1))),_1(i),un){const t=ce.player.speed/Ke.playerCruise;un.engine.frequency.value=52+t*128,un.engine2.frequency.value=26+t*64,un.filter.frequency.value=420+t*900,un.engineGain.gain.value=ce.phase==="playing"?.026+t*.032:0,un.windGain.gain.value=ce.phase==="playing"?t*t*.045:0;const n=Math.min(...ce.police.map(r=>Math.hypot(ce.player.x-r.x,ce.player.y-r.y))),s=ce.spotted?.05:Math.max(0,.035*(1-n/Ke.sirenRadius));un.sirenGain.gain.value=ce.phase==="playing"?s:0,un.siren.frequency.value=n<70?900+Math.sin(i/90)*320:720+Math.sin(i/240)*190}}requestAnimationFrame(Bh);function ko(i,e=!1){Nh(),ni=!1;const t=ou(ce,i,e);return kn=!0,wi=!1,Qn=!0,ze.homeOcclude=!1,ze.introT=1,ze.viewH=146,Ie("home").classList.add("hidden"),Ie("result").classList.add("hidden"),Ie("hud").classList.remove("hidden"),t}window.__SLIP3D__={start:cs,get game(){return ce},scene:ze,setSteer:i=>{ce.input.steer=i},setBrake:i=>{ce.input.brake=i},setNitro:i=>{ce.input.nitro=i},setAuto:i=>{ni=i,ce.auto=i},stageMirror:i=>ko(i),stageChase:(i=28)=>ko(i,!0),stagePlay:()=>ko(null,!0),stageIntro:()=>(cs(),Qn=!0,ze.introT=.1,{exitId:ce.exitId}),unfreeze:()=>{Qn=!1},mirrorInfo:()=>({...ze.mirrorInfo,frame:Ie("mirrorFrame").style.display,tag:Ie("mirrorTag").textContent,drawCalls:ze.drawCalls,queue:Ie("queue").textContent,queueDeg:Ie("queue").dataset.deg??null,queueHold:Ie("queue").dataset.hold??null,threat:Ie("threat").textContent,threatArrow:(()=>{const i=document.querySelector("#threat .scrArrow");return i?getComputedStyle(i).transform:null})(),headingDeg:Math.round(ce.player.heading*180/Math.PI)})};

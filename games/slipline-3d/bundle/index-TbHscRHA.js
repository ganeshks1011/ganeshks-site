var Lh=Object.defineProperty;var Dh=(i,e,t)=>e in i?Lh(i,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):i[e]=t;var ze=(i,e,t)=>Dh(i,typeof e!="symbol"?e+"":e,t);(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const o of r.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&n(o)}).observe(document,{childList:!0,subtree:!0});function t(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(s){if(s.ep)return;s.ep=!0;const r=t(s);fetch(s.href,r)}})();const et={playerCruise:34,accel:20,nitroSpeed:47,brakeSpeed:7,offRoadSpeed:15,steerRate:1.55,steerResponse:7,nitroRegen:.09,policeCruise:31,policeChaseEdge:[-.3,-.1,.1,.2,.35],coneRange:150,coneHalfAngle:.62,eyeFillSec:1.1,eyeDrainSec:2.2,bustFillSec:3.2,bustDrainSec:4,bustRange:34,loseSightSec:2,searchSec:9,sirenRadius:230,introZoomSec:2,cameraHeight:4.9,cameraBack:9.3,cameraAhead:22},Ih={minX:-380.9,minY:-454.6,maxX:402.9,maxY:448.8},Uh=[{id:0,x:-108.5,y:448.8,label:"Pike Street & 5th Avenue"},{id:1,x:135,y:447,label:"7th Avenue & Union Street"},{id:2,x:-186.7,y:410.6,label:"Pike Street & 4th Avenue"},{id:3,x:51.9,y:403.2,label:"Union Street & 6th Avenue"},{id:4,x:-267.9,y:360.9,label:"Pike Street & 3rd Avenue"},{id:5,x:-31,y:352.1,label:"Union Street & 5th Avenue"},{id:6,x:-351.4,y:308.3,label:"2nd Avenue & Pike Street"},{id:7,x:-116.7,y:299.2,label:"4th Avenue & Union Street"},{id:8,x:121.2,y:293.3,label:"6th Avenue & University Street"},{id:9,x:-198.2,y:249.3,label:"3rd Avenue & Union Street"},{id:10,x:36.3,y:242.2,label:"University Street & 5th Avenue"},{id:11,x:167.6,y:216.1,label:"6th Avenue & Seneca Street"},{id:12,x:-282.2,y:197.8,label:"2nd Avenue & Union Street"},{id:13,x:-47.9,y:189.6,label:"4th Avenue & University Street"},{id:14,x:301.5,y:188.2,label:"Spring Street & 7th Avenue"},{id:15,x:84.6,y:163.9,label:"Seneca Street & 5th Avenue"},{id:16,x:-129.7,y:139.5,label:"3rd Avenue & University Street"},{id:17,x:217.2,y:137.2,label:"6th Avenue & Spring Street"},{id:18,x:-380.9,y:136.6,label:"1st Avenue & Union Street"},{id:19,x:1.2,y:111.4,label:"4th Avenue & Seneca Street"},{id:20,x:349,y:109.1,label:"7th Avenue & Madison Street"},{id:21,x:-213.6,y:88.2,label:"University Street & 2nd Avenue"},{id:22,x:133.3,y:84.7,label:"Spring Street & 5th Avenue"},{id:23,x:-80.4,y:60.2,label:"3rd Avenue & Seneca Street"},{id:24,x:265.4,y:57.4,label:"6th Avenue & Madison Street"},{id:25,x:-295.9,y:37.4,label:"1st Avenue & University Street"},{id:26,x:50.3,y:33.3,label:"Spring Street & 4th Avenue"},{id:27,x:-164.2,y:9.1,label:"Seneca Street & 2nd Avenue"},{id:28,x:182.4,y:4.9,label:"5th Avenue & Madison Street"},{id:29,x:-32.7,y:-18.2,label:"Spring Street & 3rd Avenue"},{id:30,x:305.7,y:-27.7,label:"6th Avenue & Marion Street"},{id:31,x:-247,y:-41.9,label:"1st Avenue & Seneca Street"},{id:32,x:100.4,y:-45.7,label:"4th Avenue & Madison Street"},{id:33,x:-115.4,y:-69.3,label:"Spring Street & 2nd Avenue"},{id:34,x:230.6,y:-73.8,label:"5th Avenue & Marion Street"},{id:35,x:16.8,y:-96.2,label:"3rd Avenue & Madison Street"},{id:36,x:369.9,y:-98.2,label:"6th Avenue & Columbia Street"},{id:37,x:-198.5,y:-120.8,label:"1st Avenue & Spring Street"},{id:38,x:148.5,y:-125.5,label:"4th Avenue & Marion Street"},{id:39,x:-66.1,y:-148.4,label:"2nd Avenue & Madison Street"},{id:40,x:279.4,y:-153.2,label:"Columbia Street & 5th Avenue"},{id:41,x:402.9,y:-167,label:"6th Avenue & Cherry Street"},{id:42,x:65.1,y:-175.8,label:"3rd Avenue & Marion Street"},{id:43,x:-149.9,y:-199.8,label:"1st Avenue & Madison Street"},{id:44,x:198.2,y:-202.1,label:"Columbia Street & 4th Avenue"},{id:45,x:-343.7,y:-208.4,label:"Spring Street & Alaskan Way"},{id:46,x:-18.2,y:-229.6,label:"2nd Avenue & Marion Street"},{id:47,x:329.7,y:-233.1,label:"5th Avenue & Cherry Street"},{id:48,x:115.1,y:-254.9,label:"Columbia Street & 3rd Avenue"},{id:49,x:-102.5,y:-278.6,label:"1st Avenue & Marion Street"},{id:50,x:249.6,y:-282.1,label:"4th Avenue & Cherry Street"},{id:51,x:-294.8,y:-288.9,label:"Alaskan Way & Madison Street"},{id:52,x:387,y:-305.5,label:"5th Avenue & James Street"},{id:53,x:29.3,y:-306.2,label:"Columbia Street & 2nd Avenue"},{id:54,x:163.8,y:-333.6,label:"3rd Avenue & Cherry Street"},{id:55,x:-52.6,y:-356.6,label:"Columbia Street & 1st Avenue"},{id:56,x:297.5,y:-360,label:"James Street & 4th Avenue"},{id:57,x:-265,y:-361.5,label:"Alaskan Way & Marion Street"},{id:58,x:80.5,y:-383.7,label:"2nd Avenue & Cherry Street"},{id:59,x:212.4,y:-412.2,label:"James Street & 3rd Avenue"},{id:60,x:.5,y:-441.9,label:"1st Avenue & Cherry Street"},{id:61,x:-190.7,y:-448.7,label:"Columbia Street & Alaskan Way"},{id:62,x:131,y:-454.6,label:"2nd Avenue & James Street"}],Nh=[{from:2,to:0,street:"Pike Street",roadClass:"secondary",oneway:!0},{from:5,to:0,street:"5th Avenue",roadClass:"secondary",oneway:!1},{from:3,to:1,street:"Union Street",roadClass:"tertiary",oneway:!1},{from:8,to:1,street:"7th Avenue",roadClass:"secondary",oneway:!1},{from:4,to:2,street:"Pike Street",roadClass:"secondary",oneway:!0},{from:2,to:7,street:"4th Avenue",roadClass:"primary",oneway:!1},{from:3,to:5,street:"Union Street",roadClass:"tertiary",oneway:!0},{from:8,to:3,street:"6th Avenue",roadClass:"secondary",oneway:!0},{from:6,to:4,street:"Pike Street",roadClass:"secondary",oneway:!0},{from:4,to:9,street:"3rd Avenue",roadClass:"secondary",oneway:!1},{from:7,to:5,street:"Union Street",roadClass:"tertiary",oneway:!1},{from:5,to:10,street:"5th Avenue",roadClass:"secondary",oneway:!0},{from:6,to:12,street:"2nd Avenue",roadClass:"primary",oneway:!0},{from:9,to:7,street:"Union Street",roadClass:"tertiary",oneway:!1},{from:7,to:13,street:"4th Avenue",roadClass:"primary",oneway:!1},{from:8,to:10,street:"University Street",roadClass:"tertiary",oneway:!1},{from:11,to:8,street:"6th Avenue",roadClass:"secondary",oneway:!0},{from:12,to:9,street:"Union Street",roadClass:"tertiary",oneway:!1},{from:9,to:16,street:"3rd Avenue",roadClass:"secondary",oneway:!1},{from:13,to:10,street:"University Street",roadClass:"tertiary",oneway:!0},{from:15,to:10,street:"5th Avenue",roadClass:"secondary",oneway:!1},{from:11,to:15,street:"Seneca Street",roadClass:"tertiary",oneway:!0},{from:11,to:17,street:"6th Avenue",roadClass:"secondary",oneway:!1},{from:12,to:18,street:"Union Street",roadClass:"tertiary",oneway:!1},{from:21,to:12,street:"2nd Avenue",roadClass:"primary",oneway:!1},{from:16,to:13,street:"University Street",roadClass:"tertiary",oneway:!0},{from:19,to:13,street:"4th Avenue",roadClass:"primary",oneway:!0},{from:17,to:14,street:"Spring Street",roadClass:"tertiary",oneway:!0},{from:14,to:20,street:"7th Avenue",roadClass:"tertiary",oneway:!1},{from:19,to:15,street:"Seneca Street",roadClass:"tertiary",oneway:!1},{from:22,to:15,street:"5th Avenue",roadClass:"secondary",oneway:!1},{from:21,to:16,street:"University Street",roadClass:"tertiary",oneway:!0},{from:23,to:16,street:"3rd Avenue",roadClass:"secondary",oneway:!1},{from:17,to:22,street:"Spring Street",roadClass:"tertiary",oneway:!1},{from:17,to:24,street:"6th Avenue",roadClass:"secondary",oneway:!1},{from:25,to:18,street:"1st Avenue",roadClass:"secondary",oneway:!1},{from:23,to:19,street:"Seneca Street",roadClass:"tertiary",oneway:!1},{from:26,to:19,street:"4th Avenue",roadClass:"primary",oneway:!0},{from:24,to:20,street:"Madison Street",roadClass:"primary",oneway:!1},{from:25,to:21,street:"University Street",roadClass:"tertiary",oneway:!0},{from:27,to:21,street:"2nd Avenue",roadClass:"primary",oneway:!1},{from:26,to:22,street:"Spring Street",roadClass:"tertiary",oneway:!0},{from:22,to:28,street:"5th Avenue",roadClass:"secondary",oneway:!0},{from:27,to:23,street:"Seneca Street",roadClass:"tertiary",oneway:!1},{from:29,to:23,street:"3rd Avenue",roadClass:"secondary",oneway:!1},{from:24,to:28,street:"Madison Street",roadClass:"primary",oneway:!0},{from:30,to:24,street:"6th Avenue",roadClass:"secondary",oneway:!0},{from:31,to:25,street:"1st Avenue",roadClass:"secondary",oneway:!1},{from:29,to:26,street:"Spring Street",roadClass:"tertiary",oneway:!0},{from:26,to:32,street:"4th Avenue",roadClass:"primary",oneway:!1},{from:31,to:27,street:"Seneca Street",roadClass:"tertiary",oneway:!1},{from:33,to:27,street:"2nd Avenue",roadClass:"primary",oneway:!1},{from:32,to:28,street:"Madison Street",roadClass:"primary",oneway:!1},{from:28,to:34,street:"5th Avenue",roadClass:"secondary",oneway:!0},{from:33,to:29,street:"Spring Street",roadClass:"tertiary",oneway:!0},{from:29,to:35,street:"3rd Avenue",roadClass:"secondary",oneway:!1},{from:30,to:34,street:"Marion Street",roadClass:"secondary",oneway:!1},{from:36,to:30,street:"6th Avenue",roadClass:"secondary",oneway:!1},{from:31,to:37,street:"1st Avenue",roadClass:"secondary",oneway:!1},{from:35,to:32,street:"Madison Street",roadClass:"primary",oneway:!1},{from:32,to:38,street:"4th Avenue",roadClass:"primary",oneway:!1},{from:37,to:33,street:"Spring Street",roadClass:"tertiary",oneway:!0},{from:33,to:39,street:"2nd Avenue",roadClass:"primary",oneway:!0},{from:38,to:34,street:"Marion Street",roadClass:"secondary",oneway:!0},{from:40,to:34,street:"5th Avenue",roadClass:"secondary",oneway:!1},{from:39,to:35,street:"Madison Street",roadClass:"primary",oneway:!1},{from:35,to:42,street:"3rd Avenue",roadClass:"secondary",oneway:!1},{from:40,to:36,street:"Columbia Street",roadClass:"tertiary",oneway:!1},{from:36,to:41,street:"6th Avenue",roadClass:"secondary",oneway:!0},{from:37,to:43,street:"1st Avenue",roadClass:"secondary",oneway:!1},{from:37,to:45,street:"Spring Street",roadClass:"tertiary",oneway:!1},{from:42,to:38,street:"Marion Street",roadClass:"primary",oneway:!0},{from:44,to:38,street:"4th Avenue",roadClass:"primary",oneway:!0},{from:43,to:39,street:"Madison Street",roadClass:"primary",oneway:!1},{from:39,to:46,street:"2nd Avenue",roadClass:"primary",oneway:!0},{from:44,to:40,street:"Columbia Street",roadClass:"tertiary",oneway:!1},{from:40,to:47,street:"5th Avenue",roadClass:"secondary",oneway:!0},{from:47,to:41,street:"Cherry Street",roadClass:"tertiary",oneway:!0},{from:46,to:42,street:"Marion Street",roadClass:"primary",oneway:!0},{from:48,to:42,street:"3rd Avenue",roadClass:"secondary",oneway:!1},{from:49,to:43,street:"1st Avenue",roadClass:"secondary",oneway:!1},{from:43,to:51,street:"Madison Street",roadClass:"primary",oneway:!0},{from:48,to:44,street:"Columbia Street",roadClass:"tertiary",oneway:!1},{from:44,to:50,street:"4th Avenue",roadClass:"primary",oneway:!1},{from:45,to:51,street:"Alaskan Way",roadClass:"primary",oneway:!1},{from:49,to:46,street:"Marion Street",roadClass:"primary",oneway:!0},{from:53,to:46,street:"2nd Avenue",roadClass:"primary",oneway:!1},{from:50,to:47,street:"Cherry Street",roadClass:"tertiary",oneway:!0},{from:47,to:52,street:"5th Avenue",roadClass:"secondary",oneway:!0},{from:53,to:48,street:"Columbia Street",roadClass:"tertiary",oneway:!1},{from:48,to:54,street:"3rd Avenue",roadClass:"secondary",oneway:!1},{from:55,to:49,street:"1st Avenue",roadClass:"secondary",oneway:!1},{from:49,to:57,street:"Marion Street",roadClass:"primary",oneway:!1},{from:50,to:54,street:"Cherry Street",roadClass:"tertiary",oneway:!1},{from:50,to:56,street:"4th Avenue",roadClass:"primary",oneway:!1},{from:51,to:57,street:"Alaskan Way",roadClass:"primary",oneway:!1},{from:56,to:52,street:"James Street",roadClass:"secondary",oneway:!1},{from:55,to:53,street:"Columbia Street",roadClass:"tertiary",oneway:!1},{from:53,to:58,street:"2nd Avenue",roadClass:"primary",oneway:!0},{from:58,to:54,street:"Cherry Street",roadClass:"tertiary",oneway:!0},{from:59,to:54,street:"3rd Avenue",roadClass:"secondary",oneway:!1},{from:55,to:60,street:"1st Avenue",roadClass:"secondary",oneway:!1},{from:55,to:61,street:"Columbia Street",roadClass:"tertiary",oneway:!0},{from:59,to:56,street:"James Street",roadClass:"secondary",oneway:!1},{from:57,to:61,street:"Alaskan Way",roadClass:"primary",oneway:!1},{from:60,to:58,street:"Cherry Street",roadClass:"tertiary",oneway:!0},{from:58,to:62,street:"2nd Avenue",roadClass:"primary",oneway:!0},{from:59,to:62,street:"James Street",roadClass:"secondary",oneway:!1}],Fh=[{id:"level-1",name:"First Slip",policeCount:2,radioDelaySec:null,radioUpdateSec:null,interceptor:!1,startNodeId:0,exitNodeIds:[61],roadblocks:[]},{id:"level-2",name:"Radio Chatter",policeCount:3,radioDelaySec:2,radioUpdateSec:4,interceptor:!1,startNodeId:1,exitNodeIds:[60],roadblocks:[]},{id:"level-3",name:"Interceptor",policeCount:4,radioDelaySec:2,radioUpdateSec:4,interceptor:!0,startNodeId:6,exitNodeIds:[52],roadblocks:[]},{id:"level-4",name:"Two Doors",policeCount:5,radioDelaySec:2,radioUpdateSec:4,interceptor:!0,startNodeId:18,exitNodeIds:[41,52],roadblocks:[]},{id:"level-5",name:"Full Net",policeCount:6,radioDelaySec:1,radioUpdateSec:3,interceptor:!0,startNodeId:3,exitNodeIds:[62,61],roadblocks:[]}],Oh=JSON.parse(`{"buildings":[[[-302,74,-311,87,-334,125,-347,142,-329,158,-319,165,-288,185,-269,154,-251,124,-241,108,-237,97,-272,75,-282,71,-289,70],3],[[-98,299,-79,268,-75,262,-69,253,-45,213,-41,207,-14,224,-39,265,-2,287,-11,301,-33,338,-41,334,-48,329,-60,322,-67,318,-88,305],81],[[-246,208,-217,227,-207,232,-197,222,-150,147,-157,142,-179,129,-188,127,-195,127,-203,126,-206,133,-212,140,-223,157,-234,175,-242,182,-252,176,-264,197],1],[[124,65,72,33,85,3,89,-3,100,-14,117,-23,160,4,169,9,162,20,141,54,136,62],11],[[270,-191,276,-199,285,-203,292,-203,300,-204,316,-228,265,-259,254,-267,248,-258,215,-205,238,-190,261,-176],4],[[22,216,36,227,73,167,57,157,50,156,27,142,23,136,7,127,-30,186,-15,195,0,178,1,185,7,189,14,193,22,198,29,196],12],[[319,-58,351,-98,316,-119,291,-134,287,-126,274,-112,272,-105,256,-80,264,-75,260,-68,280,-56,284,-63,312,-46],0],[[-192,79,-197,87,-136,125,-129,113,-101,69,-114,54,-157,27,-163,36,-153,43,-181,86],4],[[294,-333,299,-325,303,-317,308,-310,297,-301,289,-297,282,-297,274,-298,265,-283,285,-271,328,-245,342,-267,348,-278,366,-306,356,-311,329,-328,316,-312,311,-319,307,-329,305,-336],0],[[368,-195,355,-194,353,-187,353,-179,346,-179,341,-172,335,-176,327,-179,325,-186,334,-188,332,-197,340,-195,345,-200,343,-209,335,-211,304,-168,297,-155,305,-148,314,-143,336,-130,351,-121,362,-114,369,-126,376,-136,375,-190],6],[[-262,17,-260,5,-249,-12,-242,-15,-237,-23,-224,-15,-180,11,-184,17,-218,73,-228,67,-241,59,-233,35],0],[[39,257,29,274,20,289,2,316,-7,332,-18,348,14,368,22,355,4,344,9,337,28,345,34,336,63,288,71,277],6],[[99,-68,107,-80,112,-89,104,-97,98,-103,92,-108,86,-113,101,-143,87,-152,72,-161,51,-127,46,-112,41,-103,69,-82],0],[[-289,422,-261,439,-216,439,-212,432,-201,414,-210,406,-235,391,-260,376,-272,394,-279,407],0],[[52,0,32,-15,50,-33,58,-47,74,-39,20,-78,10,-61,-7,-33,-11,-16,20,3,28,2,33,-7,41,-2,35,10,42,11],4],[[-326,183,-340,205,-352,230,-382,273,-355,291,-299,200,-320,187],3],[[-5,-123,-1,-129,7,-131,14,-127,21,-128,40,-158,37,-171,34,-183,5,-201,-6,-185,-4,-176,-10,-201,-13,-187,-8,-168,-16,-156,-22,-147,-29,-144,-29,-137,-21,-132],4],[[-272,-285,-237,-264,-198,-326,-233,-347],4],[[-157,-37,-147,-54,-171,-69,-176,-61,-186,-62,-200,-66,-210,-75,-230,-43,-203,-26,-171,-7,-171,-22,-163,-25],4],[[269,-389,291,-376,312,-409,330,-439,229,-414,251,-400],1],[[67,-337,86,-369,98,-362,116,-351,132,-341,149,-331,132,-305,115,-307,98,-317],0],[[52,131,83,149,120,88,89,69],8],[[120,-44,138,-74,199,-38,189,-22,185,-15,180,-8],24],[[215,14,227,22,246,-10,261,-30,265,-40,247,-51,236,-58,223,-38,215,-25,210,-17,205,-8,204,1,209,9],0],[[-250,-141,-278,-158,-316,-96,-289,-79,-262,-122],4],[[-204,-221,-230,-238,-269,-175,-241,-158],6],[[394,-390,355,-414,342,-394,329,-373,368,-349,374,-353,382,-366,392,-382],9],[[-144,187,-181,246,-155,262,-113,205],3],[[-32,-112,-59,-129,-97,-71,-70,-53],2],[[-146,-316,-171,-332,-165,-342,-154,-359,-132,-394,-106,-378],16],[[124,267,123,257,130,254,148,225,153,220,126,202,117,218,86,261,107,275,116,275],3],[[-159,-29,-143,-52,-131,-68,-164,-88,-194,-107,-213,-77,-200,-69,-192,-61,-182,-60,-171,-69,-147,-54,-157,-37],7],[[371,352,367,358,342,398,316,382,309,378,338,331],3],[[0,-94,-27,-111,-62,-55,-52,-48,-36,-38,-19,-63],13],[[185,-49,191,-59,205,-50,215,-67,204,-74,198,-82,175,-96,157,-104,152,-95,146,-86,145,-73,167,-59],0],[[113,-160,118,-171,100,-181,104,-187,117,-179,134,-207,121,-215,125,-221,142,-210,149,-222,120,-240,105,-216,96,-200,81,-177],9],[[-337,-12,-335,-20,-325,-45,-316,-44,-311,-51,-304,-47,-296,-60,-327,-79,-332,-71,-338,-61,-360,-25,-365,-17,-335,1,-329,-7],17],[[75,279,82,283,105,298,93,317,89,325,76,346,45,327,58,306,63,299],29],[[-120,256,-136,274,-143,269,-150,265,-113,205,-97,215,-82,224,-97,248,-110,240,-103,250,-109,259],0],[[-77,-193,-67,-198,-62,-206,-64,-215,-97,-240,-112,-225,-123,-207,-89,-181],0],[[-14,226,23,248,-1,287,-38,264],49],[[-389,98,-374,74,-367,63,-339,80,-353,103,-357,109,-366,125,-371,132,-380,126,-394,118],0],[[-32,-290,-50,-301,-65,-311,-80,-287,-84,-280,-71,-273,-51,-261,-23,-243,-14,-257,-42,-275],23],[[-124,-92,-104,-124,-84,-146,-111,-163,-138,-121,-143,-113,-136,-108,-140,-101],4],[[241,62,215,114,208,115,189,103,199,78,205,68,218,48],3],[[-221,311,-240,342,-245,350,-246,358,-220,374,-211,359,-192,329],3],[[278,13,289,-4,260,-22,252,-9,241,10,234,21,240,25,260,42,266,33],5],[[-35,-359,-6,-406,22,-388,-4,-346],2],[[-331,4,-326,-3,-315,3,-296,-33,-290,-42,-297,-50,-292,-57,-264,-40,-269,-32,-278,-22,-297,8,-303,22],26],[[180,314,196,287,165,267,172,255,163,250,155,262,137,287],0],[[71,249,77,253,88,237,100,230,118,200,88,182,70,211,64,219,76,226,83,230,78,238],0],[[-278,276,-247,231,-275,214,-303,260],8],[[-53,411,-58,416,-72,438,34,412,9,391,-10,421,-47,398],3],[[-59,2,-86,-16,-105,11,-114,26,-87,44,-79,33],34],[[130,361,163,385,186,352,153,328],36],[[18,111,44,127,61,104,67,95,72,85,58,77,45,68,33,87],3],[[-304,261,-316,280,-332,307,-306,323,-276,278,-287,272,-296,286,-305,286,-294,268],7],[[213,-137,232,-168,266,-148,246,-116,238,-121,223,-130],44],[[-43,-339,-55,-321,-38,-310,-20,-299,0,-287,12,-306,-15,-322],19],[[302,352,322,321,290,301,280,317,271,333,286,343],2],[[-36,150,-14,114,-43,97,-64,132],28],[[-46,26,-66,60,-36,77,-16,44],13],[[134,183,142,186,150,191,158,196,166,201,176,185,185,170,154,151,144,167],0],[[169,-318,148,-287,162,-279,169,-274,179,-268,191,-288,199,-300],0],[[160,-239,192,-219,211,-249,179,-268],5],[[196,-108,208,-126,213,-137,220,-152,200,-164,192,-151,173,-122],5],[[168,-429,161,-416,149,-397,168,-385,178,-380,198,-411],7],[[110,-269,129,-299,115,-307,98,-317,89,-302,80,-287,96,-277],3],[[-66,125,-47,94,-75,76,-95,107,-78,118],13],[[-81,-36,-109,-54,-128,-22,-100,-4,-90,-21],5],[[-379,193,-350,211,-332,181,-360,161],5],[[182,-268,212,-250,216,-256,225,-271,231,-279,201,-298],1],[[-113,205,-96,178,-100,170,-121,158,-144,187],7],[[-199,347,-218,377,-188,395,-170,364],10],[[-363,-59,-376,-67,-387,-73,-380,-110,-344,-88],8],[[-233,282,-214,251,-243,234,-262,264],2],[[-281,295,-300,325,-271,343,-252,313],3],[[163,-170,182,-200,153,-219,135,-188,144,-182,154,-176],3],[[149,-286,131,-257,151,-244,160,-239,179,-268,169,-274,162,-279],23],[[188,430,184,423,178,417,172,413,164,409,156,406,148,409,141,416,136,424,134,432,189,441],2],[[131,181,139,166,149,150,139,144,129,160,121,155,131,139,117,130,106,147,98,161,109,168],9],[[117,-417,97,-386,126,-369,132,-380,145,-399,131,-408],14],[[66,-273,38,-290,31,-279,19,-258,46,-242],2],[[-180,316,-151,334,-132,304,-161,287],15],[[-354,402,-334,371,-362,354,-381,385],4],[[-147,8,-125,22,-119,26,-108,8,-100,-4,-128,-22,-134,-13],5],[[36,342,19,370,27,375,40,383,49,388,67,360],11],[[-134,-135,-120,-158,-119,-165,-141,-182,-148,-176,-164,-153],25],[[-185,-167,-197,-175,-213,-185,-194,-215,-182,-208,-192,-193,-177,-205,-165,-198,-179,-175],4],[[-95,107,-114,138,-97,148,-86,155,-81,146,-73,133,-67,124,-78,118],5],[[-137,425,-129,412,-123,402,-119,396,-140,383,-148,378,-152,384,-166,407],14],[[-235,-88,-227,-101,-216,-118,-245,-135,-252,-123,-263,-105],7],[[-183,313,-172,296,-165,284,-193,266,-211,296,-200,303],0],[[-361,52,-350,36,-346,30,-338,28,-311,38,-318,47,-322,54,-332,70],0],[[-362,354,-334,371,-316,341,-344,324],8],[[-16,44,1,16,-29,-2,-46,26],0],[[76,-290,82,-300,94,-320,67,-337,48,-306],0],[[113,-91,132,-122,118,-131,104,-139,87,-112,98,-103,104,-97],8],[[-132,426,-99,442,-84,416,-92,411,-115,398],6],[[1,-336,20,-326,48,-358,39,-363,30,-369,24,-373,15,-362,8,-354,4,-345],20],[[-61,-375,-54,-376,-49,-384,-49,-391,-21,-431,-83,-394,-76,-385,-67,-379],9],[[2,386,-29,367,-44,393,-13,412],10],[[387,-234,394,-236,393,-289,385,-287,380,-280,364,-253],12],[[-302,391,-283,361,-311,344,-318,356,-304,365,-308,372,-322,363,-329,374],11],[[-77,378,-96,366,-116,396,-92,411,-79,391],20],[[302,283,321,297,329,300,333,294,337,287,342,279,338,271,318,256,314,263,310,270],3],[[-148,378,-130,348,-120,354,-109,360,-122,394,-140,383],5],[[199,-109,206,-104,221,-94,230,-97,240,-111,237,-120,223,-130,215,-134],3],[[148,-167,140,-156,133,-160,144,-182,135,-188,115,-157,144,-140,163,-170,154,-176],4],[[-80,-423,-106,-439,-122,-411,-98,-396],5],[[-67,190,-66,198,-82,224,-95,216,-90,209,-102,205,-96,195,-91,176],11],[[-3,65,6,75,32,34,26,30,16,27,-12,59],11],[[314,248,327,228,332,220,320,213,305,204,301,212,294,230,297,238,304,239],0],[[94,-430,58,-436,54,-429,48,-421,75,-400],7],[[374,422,373,352,366,363,356,384,347,398,353,402,366,412],5],[[-365,50,-355,34,-351,27,-353,20,-357,10,-376,-2,-383,10],0],[[-89,356,-77,337,-45,357,-57,376],2],[[369,243,358,236,345,229,329,250,339,260,353,268],0],[[148,-354,129,-366,149,-397,168,-385],7],[[-271,-397,-276,-390,-281,-382,-286,-374,-294,-372,-302,-377,-297,-386,-290,-396,-286,-404,-265,-436],2],[[358,-252,350,-240,346,-233,375,-215,380,-224,391,-232,366,-247],13],[[-267,15,-279,34,-251,53,-238,32,-246,28],4],[[117,130,131,139,149,150,159,133,140,121,128,114],4],[[185,170,189,164,193,158,186,150,175,136,163,136,154,151],2],[[-173,-137,-144,-119,-134,-135,-164,-153],5],[[-65,-311,-60,-319,-46,-341,-55,-321,-38,-310,-20,-299,-24,-293,-32,-290,-50,-301],0],[[-194,-152,-223,-169,-233,-153,-204,-136],6],[[85,67,56,49,44,68,57,76,61,70,77,80],11],[[36,342,67,360,72,352,76,346,45,327],0],[[-339,-437,-335,-430,-326,-422,-320,-417,-309,-409,-296,-404,-287,-402,-300,-401,-309,-403,-339,-403,-339,-430],0],[[145,-399,155,-415,127,-432,117,-417,131,-408],6],[[-6,-406,3,-421,32,-404,22,-388],3],[[-180,316,-189,332,-160,349,-151,334],8],[[292,-3,297,-11,301,-18,270,-37,261,-22,268,-18,286,-9],5],[[-189,332,-199,347,-170,364,-160,349],2],[[-192,329,-183,313,-200,303,-211,296,-221,311],0],[[-244,-72,-235,-88,-263,-105,-272,-89],4],[[-243,298,-252,313,-281,295,-271,280,-249,294],4],[[-173,-137,-182,-122,-153,-104,-144,-119],5],[[-120,332,-111,317,-82,335,-91,350],4],[[-350,211,-379,193,-368,241],2],[[26,-384,34,-379,45,-379,55,-367,65,-383,36,-401],17],[[382,331,371,285,353,314,375,328],0],[[-130,348,-120,332,-91,350,-100,365,-109,360,-118,351],5],[[9,-243,37,-226,46,-242,19,-258],5],[[-271,279,-248,292,-243,298,-233,282,-262,264],2],[[-14,-257,-9,-266,-4,-273,-27,-288,-42,-275],3],[[128,114,137,99,169,119,159,132,141,118],11],[[163,136,171,141,189,145,193,155,203,139,172,121],3],[[9,-243,4,-235,0,-228,28,-212,37,-226],3],[[-282,-74,-253,-57,-245,-70,-272,-89],7],[[-213,-185,-217,-179,-223,-169,-194,-152,-185,-167,-197,-175,-205,-172],4],[[-335,393,-320,401,-312,407,-302,391,-329,374],2],[[-349,405,-357,419,-367,434,-321,422,-330,417],3],[[-364,-59,-383,-28,-387,-73,-376,-67],15],[[-328,-327,-352,-328,-352,-304,-339,-303,-339,-311,-328,-314],0],[[178,417,187,403,187,396,187,387,178,392,169,392,160,407,168,410],3],[[-96,366,-89,356,-58,375,-65,386,-77,378],0],[[-349,405,-328,414,-321,422,-312,407,-320,401,-336,395],8],[[-77,159,-52,174,-44,162,-69,146],0],[[158,-348,178,-380,168,-385,148,-354],7],[[-367,63,-361,52,-332,70,-339,80],3],[[93,441,61,422,52,419,44,433],3],[[-120,256,-111,262,-119,284,-136,274],3],[[-391,50,-393,93,-377,58],0],[[-16,89,-3,98,7,82,-6,73],3],[[127,-432,155,-415,164,-430],0],[[-298,437,-289,422,-261,439],8],[[13,-438,27,-430,42,-420,51,-434],10],[[-32,79,-16,89,-9,77,-24,68],0],[[22,355,28,345,10,334,4,344],0],[[-380,303,-368,311,-386,340],7],[[371,284,386,294,393,283,380,276],9],[[-370,431,-365,421,-369,415,-383,411,-392,401],7],[[388,253,380,265,393,283],10],[[366,107,376,85,374,112],9],[[-341,-297,-355,-297,-352,-289,-340,-288],0],[[185,-440,197,-433,203,-429,212,-435],4],[[-66,-27,-77,-33,-86,-20],0],[[-394,141,-386,146,-390,164],13],[[339,441,331,435,324,433,322,440],3],[[393,283,380,276,385,268],1]],"pois":[[-323,133,"culture","Seattle Art Museum"],[-392,223,"culture","Showbox at the Market"],[20,295,"culture","5th Avenue Theater"],[-11,346,"culture","Museum of Illusions"],[-258,237,"culture","The Triple Door"],[-174,-189,"culture","Michael Birawer Gallery"],[316,-158,"culture","Seattle Presents"],[352,-161,"culture","Seattle Municipal Tower Ga"],[-83,380,"food","Elephant and Castle"],[-107,-349,"food","Owl 'N Thistle"],[25,-433,"food","Cocoa Banana"],[-49,162,"food","Purple Cafe and Wine Bar -"],[102,-387,"food","The Bistro"],[-347,174,"food","Musubi Kai"],[114,424,"food","Cortina"],[-2,152,"food","4th Avenue Espresso Bar"],[-71,195,"food","The Capital Grille"],[-192,271,"food","Gelatiamo"],[-38,212,"food","Fogo de Chão"],[29,369,"food","Blue Water Taco Grill"],[-331,426,"food","Pho 25"],[-273,34,"food","The Diller Room"],[-355,15,"food","Noi Thai Cuisine"],[-330,61,"food","Mason's Famous Lobster Rol"],[-221,252,"food","Wild Ginger - Seattle"],[-293,257,"food","Hot As Pho!"],[-294,325,"food","Spice King"],[51,65,"food","1928 Tap and Grill"],[-268,-38,"food","Reuben’s Brews"],[-304,15,"food","Von's 1000 Spirits"],[-143,-178,"food","Rosebay"],[-258,-173,"food","Skalka"],[113,-219,"food","Caffe D'arte"],[5,-229,"food","Metropolitan Grill"],[-122,-307,"food","Ferry Noodle House"],[-361,-277,"food","Ivar's Acres of Clams"],[-261,387,"food","Chipotle"],[-25,376,"food","Freya Bakery & Cafe"],[-278,415,"food","Market at Century Square"],[-386,-214,"food","The Frankfurter"],[-178,372,"food","Veggie Grill"],[155,-282,"food","Piroshki on 3rd"],[127,-306,"food","Pegasus Coffee"],[-154,-330,"food","Top Pot Doughnuts"],[119,331,"food","MOD Pizza"],[-358,104,"food","Fonté Coffee"],[152,5,"food","Howdy Y'all Coffee"],[98,298,"food","Redtrees"],[-175,173,"food","Honor Coffee & Tea"],[15,428,"food","Sushi Kudasai"],[-66,2,"food","Potbelly"],[22,-72,"food","Mel's Market"],[-23,-103,"food","Joy Bento"],[26,37,"food","Marin"],[-28,-56,"food","Phoenix Cafe"],[-57,-123,"food","Mighty-O Donuts"],[46,-104,"food","Market Fresh"],[50,-56,"food","Soups du Jour"],[-41,-149,"food","Pabla Punjabi Cuisine"],[-6,-163,"food","Atlantic Street Pizza"],[-83,-80,"food","Poke Alice"],[-21,83,"food","Bernard's on Seneca"],[-292,-86,"food","Post Alley Pizza"],[382,114,"food","Coffee Tree and Bop"],[-312,94,"food","Market"],[23,110,"food","Trace"],[135,389,"food","Starbucks"],[55,427,"food","Vivienne's Bistro"],[146,285,"food","Voxx Coffee"],[169,183,"food","Regatta Bar & Grille"],[336,-202,"food","Chew Chews"],[70,221,"food","Mustardseed Cafe & Caterin"],[257,-261,"food","Starbucks"],[-128,241,"food","Union Deli"],[32,184,"food","Founders Club"],[-142,-57,"food","Walla Walla Farms Cafe & C"],[-35,430,"food","Starbucks"],[350,343,"food","A Pizza Mart"],[138,104,"food","Tulio"],[35,217,"food","The George"],[259,31,"food","The Fig and the Judge"],[308,-226,"food","The Organic Coup"],[-46,109,"food","The Original Deli"],[272,-234,"food","Elemental Pizza - Columbia"],[237,-55,"food","Madison Street Market & De"],[-369,312,"food","Ben Paris"],[226,15,"food","Retro Coffee"],[-221,64,"food","Ladro"],[-313,288,"food","Evergreens"],[-89,298,"food","Mendocino Farms"],[-69,435,"food","Olympia Coffee"],[-154,315,"food","Harbor Cafe"],[251,-202,"food","Monorail Espresso"],[-259,-292,"food","Super Chix"],[-236,-334,"food","aroom"],[-292,135,"food","Porter"],[188,-441,"shop","Nine Swans"],[-65,-305,"shop","Mosaic Salon & Spa"],[-331,215,"shop","Target"],[66,-409,"shop","Chief Printing"],[158,-432,"shop","LMI Office Supply"],[123,-424,"shop","Sew Generously"],[-113,338,"shop","Men's Wearhouse"],[-177,435,"shop","Portland Leather"],[-142,414,"shop","Carhartt"],[-87,230,"shop","Northwest Pendleton"],[-217,310,"shop","Samuels Jewelers"],[8,252,"shop","Suitsupply"],[-386,423,"shop","John Fluevog Shoes"],[-237,-94,"shop","Patricia Rovzar Gallery"],[-210,-53,"shop","Eyes On You"],[-361,-96,"shop","McKinnon Furniture"],[71,140,"shop","Community Grocery and Teri"],[-275,-210,"shop","CBD Furniture"],[-177,-124,"shop","Watson Kennedy"],[87,-181,"shop","7-Eleven"],[-176,84,"shop","Abmeyer & Wood Fine Art"],[-106,137,"shop","Steinway Piano Gallery"],[-152,262,"shop","Seattle Vision"],[357,313,"shop","Han's Grocery"],[88,405,"shop","Floral Masters"],[100,373,"shop","Marco"],[-22,-256,"shop","Goodie Box"],[-151,43,"shop","Peter Lopez Salon"],[275,-109,"shop","The UPS Store"],[-204,213,"shop","Benaroya Hall Ticket Offic"],[-157,-147,"shop","Moorea Seal"],[-211,145,"shop","Delicatus"],[76,-84,"shop","Belle Epicurean"],[-246,-8,"shop","The Shop by Porter"]],"signals":[[168,216],[-247,-42],[217,137],[345,-439],[-134,-406],[-184,-328],[-232,-250],[-281,-172],[270,280],[115,-255],[198,-202],[279,-153],[-351,308],[-268,361],[-187,411],[-198,-121],[-115,-69],[-33,-18],[50,33],[133,85],[302,188],[384,239],[-4,-437],[-150,-200],[-296,37],[-248,-367],[265,57],[121,293],[52,403],[-66,-148],[17,-96],[100,-46],[182,5],[349,109],[-164,9],[-80,60],[1,111],[85,164],[334,317],[81,-384],[-214,88],[-282,198],[-198,249],[-117,299],[-31,352],[250,-282],[330,-233],[-48,190],[36,242],[65,-176],[149,-125],[231,-74],[212,-412],[298,-360],[379,-310],[-363,147],[164,-334],[-391,-131],[-344,-208],[-66,-364],[-305,-297],[-180,-433],[-211,-437],[-45,-368],[-109,-267],[-30,-237],[-27,-215],[22,-294],[43,-298]],"lamps":[[-11,201],[11,214],[54,-171],[40,-152],[16,-110],[33,-95],[45,-124],[55,-142],[68,-162],[-393,-150],[-381,-175],[-367,-122],[384,41],[374,58],[214,328],[246,326],[246,298],[232,339],[219,301],[209,280],[242,359],[299,424],[290,412],[-73,-376],[-87,-385],[-309,-315],[-26,331],[34,257],[-3,228],[23,244],[18,259],[10,297],[-11,330],[0,312],[-15,313]],"trees":[[-358,-5],[-340,8],[-311,23],[14,129],[28,137],[-9,145],[45,148],[61,157],[-18,162],[-27,177],[-1,188],[-26,192],[9,198],[21,221],[72,220],[62,230],[86,231],[78,244],[353,307],[20,-119],[44,-156],[34,-109],[47,-129],[58,-147],[-247,-343],[-274,-299],[-370,-143],[-361,-158],[-354,-169],[-344,-185],[-324,-219],[-317,-231],[-309,-242],[-302,-253],[-295,-265],[-254,-332],[-263,-316],[-235,-352],[-150,-424],[-161,-432],[-323,-202],[-307,-194],[-292,-184],[-370,-123],[-266,-279],[-252,-270],[-218,-392],[-208,-408],[-208,-430],[-215,-419],[-225,-404],[-232,-393],[-253,-392],[-246,-403],[-244,-416],[-224,-438],[-235,-431],[-273,-359],[-284,-351],[-286,-336],[-298,-325],[-294,-311],[-65,-371],[-100,-392],[-122,-416],[-80,-380],[-112,-399],[-111,-438],[-33,-373],[-44,-382],[-16,-430],[-22,-418],[-33,-401],[102,-434],[94,-421],[81,-400],[-169,-340],[-168,-312],[-148,-300],[-135,-292],[-122,-263],[-20,-331],[-35,-340],[-58,-331],[-66,-318],[53,-354],[-170,429],[-248,363],[13,238],[-24,327],[1,231],[21,255],[-21,216],[0,289],[-9,304]],"parks":[[[173,42,186,21,213,37,198,61]],[[190,74,174,99,179,84,163,92,148,82,161,61,171,60]],[[374,-353,386,-345,392,-382,383,-368]],[[219,300,210,294,208,310,197,315,209,322]],[[216,314,210,327,220,326,226,316,228,303,230,292,219,296]],[[294,250,315,252,296,284,281,275,282,265]],[[-290,-369,-282,-381,-212,-442,-241,-395,-248,-384,-263,-361,-290,-320,-297,-303,-305,-289,-315,-272,-332,-251,-346,-223,-352,-213,-357,-204,-372,-181,-387,-162,-392,-146,-389,-210,-382,-220,-375,-230,-341,-286,-328,-308,-321,-320,-305,-345]]]}`),Bh={bounds:Ih,nodes:Uh,edges:Nh,levels:Fh,details:Oh},tt=Bh,Tt=new Map(tt.nodes.map(i=>[i.id,i])),sn=new Map;for(const i of tt.nodes)sn.set(i.id,[]);for(const i of tt.edges){const e=Tt.get(i.from),t=Tt.get(i.to),n=Math.hypot(t.x-e.x,t.y-e.y);sn.get(i.from).push({to:i.to,edge:i,angle:Math.atan2(t.y-e.y,t.x-e.x),len:n}),i.oneway||sn.get(i.to).push({to:i.from,edge:i,angle:Math.atan2(e.y-t.y,e.x-t.x),len:n})}const zh=i=>Math.atan2(Math.sin(i),Math.cos(i));function Rs(i,e){return zh(e-i)}function Vr(i,e){const t=Tt.get(i),n=Tt.get(e);return{from:i,to:e,dist:0,len:Math.hypot(n.x-t.x,n.y-t.y),speed:0,x:t.x,y:t.y,heading:Math.atan2(n.y-t.y,n.x-t.x),street:""}}function Uo(i,e){if(i===e)return null;const t=new Map([[i,-1]]),n=[i];for(;n.length;){const s=n.shift();for(const r of sn.get(s)??[])if(!t.has(r.to)){if(t.set(r.to,s),r.to===e){let o=e;for(;t.get(o)!==i&&t.get(o)!==-1;)o=t.get(o);return o}n.push(r.to)}}return null}function Ps(i,e){let t=tt.nodes[0].id,n=1e18;for(const s of tt.nodes){const r=(s.x-i)**2+(s.y-e)**2;r<n&&(n=r,t=s.id)}return t}function kh(i,e,t,n,s,r,o,a){const c=(t-i)*(a-r)-(n-e)*(o-s);if(Math.abs(c)<1e-9)return!1;const l=((s-i)*(a-r)-(r-e)*(o-s))/c,h=((s-i)*(n-e)-(r-e)*(t-i))/c;return l>.02&&l<.98&&h>0&&h<1}const Cc=tt.details.buildings.map(([i])=>{let e=1e9,t=-1e9,n=1e9,s=-1e9;for(let l=0;l<i.length;l+=2)e=Math.min(e,i[l]),t=Math.max(t,i[l]),n=Math.min(n,i[l+1]),s=Math.max(s,i[l+1]);let r=0,o=0;const a=i.length/2;for(let l=0;l<i.length;l+=2)r+=i[l]/a,o+=i[l+1]/a;const c=i.map((l,h)=>h%2===0?r+(l-r)*.78:o+(l-o)*.78);return{poly:i,shrunk:c,cx:r,cy:o,minX:e,maxX:t,minY:n,maxY:s}});function Hh(i,e,t,n){for(const{poly:s,minX:r,maxX:o,minY:a,maxY:c}of Cc)if(!(Math.max(i,t)<r||Math.min(i,t)>o||Math.max(e,n)<a||Math.min(e,n)>c))for(let l=0;l<s.length;l+=2){const h=(l+2)%s.length;if(kh(i,e,t,n,s[l],s[l+1],s[h],s[h+1]))return!1}return!0}function No(i,e,t){return(sn.get(i)??[]).filter(n=>n.to!==t||(sn.get(i)??[]).length===1)}function Wr(i,e,t,n,s){const r=sn.get(i)??[];if(!r.length)return null;const o=No(i,e,t);return o.length?o.map(c=>({a:c,rel:Rs(e,c.angle)})).sort((c,l)=>Math.abs(c.rel)-Math.abs(l.rel))[0].a:r[0]}function La(i){const e=i.player,t=Da(i)?Ps(e.x-Math.cos(e.heading)*300,e.y-Math.sin(e.heading)*300):i.exitId,n=Ps(e.x,e.y),r=Uo(n,t)??t,o=Tt.get(r);return{x:o.x,y:o.y,node:r}}function Rc(i){const e=La(i);if(!e)return null;const t=Math.atan2(e.y-i.player.y,e.x-i.player.x),n=Rs(i.player.heading,t);return{turn:Math.abs(n)<.35?"straight":n>0?"left":"right",angle:t,to:e.node}}function Pc(i){const e=Ps(i.player.x,i.player.y),t=i.exitId,n=new Map([[e,-1]]),s=[e];for(;s.length;){const d=s.shift();if(d===t)break;for(const p of sn.get(d)??[])n.has(p.to)||(n.set(p.to,d),s.push(p.to))}if(!n.has(t))return[];const r=[];for(let d=t;d!==-1;d=n.get(d))r.unshift(d);const o=r.map(d=>{const p=Tt.get(d);return{x:p.x,y:p.y}});if(o.length<2)return o;const a=o[0],c=o[1],l=c.x-a.x,h=c.y-a.y,f=Math.max(0,Math.min(1,((i.player.x-a.x)*l+(i.player.y-a.y)*h)/(l*l+h*h||1)));return[{x:a.x+l*f,y:a.y+h*f},...o.slice(1)]}function Lc(i,e){const t=tt.levels[Math.min(i,tt.levels.length-1)],n=t.startNodeId,s=(sn.get(n)??[])[0],r=Vr(n,s.to);r.street=s.edge.street;const o=t.exitNodeIds[0],a=tt.nodes.filter(h=>(sn.get(h.id)??[]).length>0&&Math.hypot(h.x-r.x,h.y-r.y)>320).sort(()=>e()-.5),c=[];for(let h=0;h<t.policeCount;h++){const f=a[h%a.length],d=(sn.get(f.id)??[])[0];c.push({...Vr(f.id,d.to),mode:"patrol",targetNode:f.id,sees:!1,lastKnown:null})}const l=[];for(let h=0;h<26;h++){const f=tt.edges[Math.floor(e()*tt.edges.length)],d=!f.oneway&&e()>.5,p=Vr(d?f.to:f.from,d?f.from:f.to);p.dist=e()*p.len,p.speed=13+e()*7,p.street=f.street,l.push({...p,lane:e()>.5?1:-1,hue:e()})}return{lane:0,laneTarget:0,traffic:l,crashCooldown:0,level:i,time:0,player:r,police:c,input:{steer:0,brake:!1,nitro:!1},steerAngle:0,autoAt:-1,nitro:1,offRoad:!1,eye:0,bust:0,spotted:!1,searching:!1,loseTimer:0,searchTimer:0,exitId:o,phase:"intro",score:0,spottedCount:0,nearMisses:0,drift:0,message:"",auto:!1,nearMissCooldown:0}}function rl(i,e,t){let n=i.speed*e,s=0;for(;n>0&&s++<8;){const c=i.len-i.dist;if(n<c){i.dist+=n,n=0;break}n-=c;const l=i.to,h=i.from,f=t(l,i.heading,h);if(!f){i.dist=i.len;break}i.from=l,i.to=f.to,i.len=f.len,i.dist=0,i.street=f.edge.street,i.heading=f.angle}const r=Tt.get(i.from),o=Tt.get(i.to),a=i.len?i.dist/i.len:0;i.x=r.x+(o.x-r.x)*a,i.y=r.y+(o.y-r.y)*a}function Da(i){return i.spotted||i.searching||i.eye>.02}const ol=tt.edges.map(i=>{const e=Tt.get(i.from),t=Tt.get(i.to);return{e:i,ax:e.x,ay:e.y,bx:t.x,by:t.y,len:Math.hypot(t.x-e.x,t.y-e.y),half:i.roadClass==="primary"?12:i.roadClass==="secondary"?10:8}});function Gh(i,e){let t=ol[0],n=1e18,s=0,r=i,o=e;for(const a of ol){const c=a.bx-a.ax,l=a.by-a.ay,h=Math.max(0,Math.min(1,((i-a.ax)*c+(e-a.ay)*l)/(a.len*a.len))),f=a.ax+c*h,d=a.ay+l*h,p=(i-f)**2+(e-d)**2;p<n&&(n=p,t=a,s=h,r=f,o=d)}return{seg:t,dist:Math.sqrt(n),t:s,x:r,y:o}}function al(i,e,t){let n=!1;for(let s=0,r=t.length-2;s<t.length;r=s,s+=2){const o=t[s],a=t[s+1],c=t[r],l=t[r+1];a>e!=l>e&&i<(c-o)*(e-a)/(l-a)+o&&(n=!n)}return n}function Vh(i){const e=i.player;for(const t of Cc){if(e.x<t.minX||e.x>t.maxX||e.y<t.minY||e.y>t.maxY||!al(e.x,e.y,t.shrunk))continue;let n=e.x-t.cx,s=e.y-t.cy;const r=Math.hypot(n,s)||1;n/=r,s/=r;for(let o=0;o<40&&al(e.x,e.y,t.shrunk);o++)e.x+=n*1.2,e.y+=s*1.2;e.speed>11&&(e.speed=11,i.message="CRASH");return}}function Wh(i,e){const t=i.player,n=i.input;i.steerAngle+=(n.steer-i.steerAngle)*Math.min(1,e*et.steerResponse);const s=Gh(t.x,t.y);i.offRoad=s.dist>s.seg.half+2.5;const r=n.nitro&&i.nitro>.02&&!n.brake;i.nitro=Math.max(0,Math.min(1,i.nitro+(r?-.34:et.nitroRegen)*e));let o=n.brake?et.brakeSpeed:r?et.nitroSpeed:et.playerCruise;i.offRoad&&(o=Math.min(o,et.offRoadSpeed)),o-=Math.abs(i.steerAngle)*Math.min(9,t.speed*.22);const a=n.brake?34:et.accel;t.speed+=Math.sign(o-t.speed)*Math.min(Math.abs(o-t.speed),a*e);const c=Math.min(1,t.speed/16)*(1-Math.max(0,t.speed-34)*.008);if(t.heading+=i.steerAngle*et.steerRate*c*e,t.x+=Math.cos(t.heading)*t.speed*e,t.y+=Math.sin(t.heading)*t.speed*e,i.offRoad&&s.dist>s.seg.half+7){const h=Math.min(1,e*1.6);t.x+=(s.x-t.x)*h*.24,t.y+=(s.y-t.y)*h*.24}Vh(i),t.from=s.seg.e.from,t.to=s.seg.e.to,t.len=s.seg.len,t.dist=s.t*s.seg.len,t.street=s.seg.e.street,i.drift=Math.abs(i.steerAngle)>.82&&t.speed>24?Math.min(1,i.drift+e*2.4):Math.max(0,i.drift-e*1.8);const l=Tt.get(i.exitId);!Da(i)&&Math.hypot(t.x-l.x,t.y-l.y)<19&&(i.phase="escaped",i.score+=500)}function Xh(i,e,t){if(i.phase!=="playing")return;i.time+=e;const n=i.player;if(Wh(i,e),i.phase!=="playing")return;let s=!1,r=1e9;for(const l of i.police){const h=n.x-l.x,f=n.y-l.y,d=Math.hypot(h,f),p=Math.abs(Rs(l.heading,Math.atan2(f,h)));l.sees=d<et.coneRange&&(p<et.coneHalfAngle||d<26)&&Hh(l.x,l.y,n.x,n.y),l.sees&&(s=!0,r=Math.min(r,d),l.lastKnown={x:n.x,y:n.y})}if(s){const l=1.6-Math.min(1,r/et.coneRange);i.eye=Math.min(1,i.eye+e/et.eyeFillSec*l),i.loseTimer=0,i.eye>=1&&!i.spotted&&(i.spotted=!0,i.searching=!1,i.spottedCount++,i.message="SPOTTED")}else i.eye=Math.max(0,i.eye-e/et.eyeDrainSec),i.spotted?(i.loseTimer+=e,i.loseTimer>et.loseSightSec&&(i.spotted=!1,i.searching=!0,i.searchTimer=et.searchSec,i.eye=0,i.message="LOST THEM",i.score+=150)):i.searching&&(i.searchTimer-=e,i.searchTimer<=0&&(i.searching=!1,i.message="CLEAR"));const o=i.police.some(l=>l.sees&&Math.hypot(n.x-l.x,n.y-l.y)<et.bustRange);if(i.spotted&&o?i.bust=Math.min(1,i.bust+e/et.bustFillSec):i.bust=Math.max(0,i.bust-e/et.bustDrainSec),i.bust>=1){i.phase="busted";return}i.nearMissCooldown-=e,i.nearMissCooldown<=0&&i.police.some(l=>!l.sees&&Math.hypot(n.x-l.x,n.y-l.y)<20)&&(i.nearMisses++,i.score+=75,i.nearMissCooldown=3,i.message="NEAR MISS +75");const a=et.policeChaseEdge[Math.min(i.level,4)];for(const l of i.police){l.mode=l.sees&&i.eye>.15?i.spotted?"chase":"follow":i.searching&&l.lastKnown?"search":"patrol";const h=l.mode==="chase"?et.playerCruise+a:l.mode==="follow"?et.policeCruise+1:l.mode==="search"?et.policeCruise:et.policeCruise-7;l.speed+=Math.sign(h-l.speed)*Math.min(Math.abs(h-l.speed),18*e),rl(l,e,(f,d,p)=>{if(l.mode==="chase"||l.mode==="follow"){const x=Ps(n.x+Math.cos(n.heading)*40,n.y+Math.sin(n.heading)*40),m=Uo(f,x),u=(sn.get(f)??[]).find(g=>g.to===m);return u||Wr(f,d,p)}if(l.mode==="search"&&l.lastKnown){const x=Uo(f,Ps(l.lastKnown.x,l.lastKnown.y)),m=(sn.get(f)??[]).find(u=>u.to===x);if(m&&t()>.25)return m}const _=No(f,d,p);return _[Math.floor(t()*_.length)]??Wr(f,d,p)})}i.crashCooldown-=e;for(const l of i.traffic){rl(l,e,(d,p,_)=>{const x=No(d,p,_);return x[Math.floor(t()*x.length)]??Wr(d,p,_)});const h=Math.hypot(n.x-l.x,n.y-l.y),f=Math.abs(Rs(n.heading,l.heading))<.6;h<7.5&&i.crashCooldown<=0?(n.speed=Math.min(n.speed,9),i.crashCooldown=2.5,i.message="CRASH",i.bust=Math.min(1,i.bust+(i.spotted?.12:0))):f&&h<13&&h>=7.5&&n.speed>l.speed+12&&i.nearMissCooldown<=0&&(i.nearMisses++,i.score+=60,i.nearMissCooldown=2,i.message="TRAFFIC NEAR MISS +60")}i.police.some(l=>l.mode==="chase"&&Math.hypot(n.x-l.x,n.y-l.y)<16)&&i.spotted&&(i.bust=Math.min(1,i.bust+e*.05)),i.score+=e*2}function qh(i){if(!i.auto||i.time-i.autoAt<.12)return;i.autoAt=i.time;const e=i.player,t=Pc(i);if(t.length<2)return;let n=30,s=t[t.length-1].x,r=t[t.length-1].y;for(let a=0;a+1<t.length;a++){const c=t[a],l=t[a+1],h=Math.hypot(l.x-c.x,l.y-c.y);if(n<=h){s=c.x+(l.x-c.x)*(n/h),r=c.y+(l.y-c.y)*(n/h);break}n-=h}const o=Rs(e.heading,Math.atan2(r-e.y,s-e.x));i.input.steer=o>.07?1:o<-.07?-1:0,i.input.brake=Math.abs(o)>.85&&e.speed>18,i.input.nitro=Math.abs(o)<.12&&i.spotted}/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Ia="180",Yh=0,ll=1,$h=2,Dc=1,Ic=2,Nn=3,jn=0,qt=1,Pt=2,Jn=0,Ki=1,Zn=2,cl=3,hl=4,Jh=5,fi=100,Zh=101,Kh=102,jh=103,Qh=104,eu=200,tu=201,nu=202,iu=203,Fo=204,Oo=205,su=206,ru=207,ou=208,au=209,lu=210,cu=211,hu=212,uu=213,fu=214,Bo=0,zo=1,ko=2,ts=3,Ho=4,Go=5,Vo=6,Wo=7,Uc=0,du=1,pu=2,Kn=0,mu=1,gu=2,_u=3,Nc=4,xu=5,vu=6,yu=7,Fc=300,ns=301,is=302,Cr=303,Xo=304,Br=306,Ls=1e3,mi=1001,qo=1002,rn=1003,Mu=1004,Ws=1005,bn=1006,Xr=1007,gi=1008,An=1009,Oc=1010,Bc=1011,Ds=1012,Ua=1013,Mi=1014,wn=1015,ks=1016,Na=1017,Fa=1018,Is=1020,zc=35902,kc=35899,Hc=1021,Gc=1022,vn=1023,Us=1026,Ns=1027,Oa=1028,Ba=1029,Vc=1030,za=1031,ka=1033,Er=33776,br=33777,wr=33778,Tr=33779,Yo=35840,$o=35841,Jo=35842,Zo=35843,Ko=36196,jo=37492,Qo=37496,ea=37808,ta=37809,na=37810,ia=37811,sa=37812,ra=37813,oa=37814,aa=37815,la=37816,ca=37817,ha=37818,ua=37819,fa=37820,da=37821,pa=36492,ma=36494,ga=36495,_a=36283,xa=36284,va=36285,ya=36286,Su=3200,Eu=3201,Wc=0,bu=1,xn="",en="srgb",ss="srgb-linear",Rr="linear",gt="srgb",Ai=7680,ul=519,wu=512,Tu=513,Au=514,Xc=515,Cu=516,Ru=517,Pu=518,Lu=519,Ma=35044,fl="300 es",Tn=2e3,Pr=2001;class ls{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){const n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){const n=this._listeners;if(n===void 0)return;const s=n[e];if(s!==void 0){const r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const n=t[e.type];if(n!==void 0){e.target=this;const s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}}const Nt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],qr=Math.PI/180,Sa=180/Math.PI;function On(){const i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Nt[i&255]+Nt[i>>8&255]+Nt[i>>16&255]+Nt[i>>24&255]+"-"+Nt[e&255]+Nt[e>>8&255]+"-"+Nt[e>>16&15|64]+Nt[e>>24&255]+"-"+Nt[t&63|128]+Nt[t>>8&255]+"-"+Nt[t>>16&255]+Nt[t>>24&255]+Nt[n&255]+Nt[n>>8&255]+Nt[n>>16&255]+Nt[n>>24&255]).toLowerCase()}function nt(i,e,t){return Math.max(e,Math.min(t,i))}function Du(i,e){return(i%e+e)%e}function Yr(i,e,t){return(1-t)*i+t*e}function Sn(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function _t(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}class fe{constructor(e=0,t=0){fe.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=nt(this.x,e.x,t.x),this.y=nt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=nt(this.x,e,t),this.y=nt(this.y,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(nt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(nt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*n-o*s+e.x,this.y=r*s+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class En{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,o,a){let c=n[s+0],l=n[s+1],h=n[s+2],f=n[s+3];const d=r[o+0],p=r[o+1],_=r[o+2],x=r[o+3];if(a===0){e[t+0]=c,e[t+1]=l,e[t+2]=h,e[t+3]=f;return}if(a===1){e[t+0]=d,e[t+1]=p,e[t+2]=_,e[t+3]=x;return}if(f!==x||c!==d||l!==p||h!==_){let m=1-a;const u=c*d+l*p+h*_+f*x,g=u>=0?1:-1,E=1-u*u;if(E>Number.EPSILON){const C=Math.sqrt(E),P=Math.atan2(C,u*g);m=Math.sin(m*P)/C,a=Math.sin(a*P)/C}const v=a*g;if(c=c*m+d*v,l=l*m+p*v,h=h*m+_*v,f=f*m+x*v,m===1-a){const C=1/Math.sqrt(c*c+l*l+h*h+f*f);c*=C,l*=C,h*=C,f*=C}}e[t]=c,e[t+1]=l,e[t+2]=h,e[t+3]=f}static multiplyQuaternionsFlat(e,t,n,s,r,o){const a=n[s],c=n[s+1],l=n[s+2],h=n[s+3],f=r[o],d=r[o+1],p=r[o+2],_=r[o+3];return e[t]=a*_+h*f+c*p-l*d,e[t+1]=c*_+h*d+l*f-a*p,e[t+2]=l*_+h*p+a*d-c*f,e[t+3]=h*_-a*f-c*d-l*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,c=Math.sin,l=a(n/2),h=a(s/2),f=a(r/2),d=c(n/2),p=c(s/2),_=c(r/2);switch(o){case"XYZ":this._x=d*h*f+l*p*_,this._y=l*p*f-d*h*_,this._z=l*h*_+d*p*f,this._w=l*h*f-d*p*_;break;case"YXZ":this._x=d*h*f+l*p*_,this._y=l*p*f-d*h*_,this._z=l*h*_-d*p*f,this._w=l*h*f+d*p*_;break;case"ZXY":this._x=d*h*f-l*p*_,this._y=l*p*f+d*h*_,this._z=l*h*_+d*p*f,this._w=l*h*f-d*p*_;break;case"ZYX":this._x=d*h*f-l*p*_,this._y=l*p*f+d*h*_,this._z=l*h*_-d*p*f,this._w=l*h*f+d*p*_;break;case"YZX":this._x=d*h*f+l*p*_,this._y=l*p*f+d*h*_,this._z=l*h*_-d*p*f,this._w=l*h*f-d*p*_;break;case"XZY":this._x=d*h*f-l*p*_,this._y=l*p*f-d*h*_,this._z=l*h*_+d*p*f,this._w=l*h*f+d*p*_;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],s=t[4],r=t[8],o=t[1],a=t[5],c=t[9],l=t[2],h=t[6],f=t[10],d=n+a+f;if(d>0){const p=.5/Math.sqrt(d+1);this._w=.25/p,this._x=(h-c)*p,this._y=(r-l)*p,this._z=(o-s)*p}else if(n>a&&n>f){const p=2*Math.sqrt(1+n-a-f);this._w=(h-c)/p,this._x=.25*p,this._y=(s+o)/p,this._z=(r+l)/p}else if(a>f){const p=2*Math.sqrt(1+a-n-f);this._w=(r-l)/p,this._x=(s+o)/p,this._y=.25*p,this._z=(c+h)/p}else{const p=2*Math.sqrt(1+f-n-a);this._w=(o-s)/p,this._x=(r+l)/p,this._y=(c+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(nt(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,s=e._y,r=e._z,o=e._w,a=t._x,c=t._y,l=t._z,h=t._w;return this._x=n*h+o*a+s*l-r*c,this._y=s*h+o*c+r*a-n*l,this._z=r*h+o*l+n*c-s*a,this._w=o*h-n*a-s*c-r*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);const n=this._x,s=this._y,r=this._z,o=this._w;let a=o*e._w+n*e._x+s*e._y+r*e._z;if(a<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,a=-a):this.copy(e),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;const c=1-a*a;if(c<=Number.EPSILON){const p=1-t;return this._w=p*o+t*this._w,this._x=p*n+t*this._x,this._y=p*s+t*this._y,this._z=p*r+t*this._z,this.normalize(),this}const l=Math.sqrt(c),h=Math.atan2(l,a),f=Math.sin((1-t)*h)/l,d=Math.sin(t*h)/l;return this._w=o*f+this._w*d,this._x=n*f+this._x*d,this._y=s*f+this._y*d,this._z=r*f+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class I{constructor(e=0,t=0,n=0){I.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(dl.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(dl.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(e){const t=this.x,n=this.y,s=this.z,r=e.x,o=e.y,a=e.z,c=e.w,l=2*(o*s-a*n),h=2*(a*t-r*s),f=2*(r*n-o*t);return this.x=t+c*l+o*f-a*h,this.y=n+c*h+a*l-r*f,this.z=s+c*f+r*h-o*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=nt(this.x,e.x,t.x),this.y=nt(this.y,e.y,t.y),this.z=nt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=nt(this.x,e,t),this.y=nt(this.y,e,t),this.z=nt(this.z,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(nt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,s=e.y,r=e.z,o=t.x,a=t.y,c=t.z;return this.x=s*c-r*a,this.y=r*o-n*c,this.z=n*a-s*o,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return $r.copy(this).projectOnVector(e),this.sub($r)}reflect(e){return this.sub($r.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(nt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const $r=new I,dl=new En;class Ke{constructor(e,t,n,s,r,o,a,c,l){Ke.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,c,l)}set(e,t,n,s,r,o,a,c,l){const h=this.elements;return h[0]=e,h[1]=s,h[2]=a,h[3]=t,h[4]=r,h[5]=c,h[6]=n,h[7]=o,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],h=n[4],f=n[7],d=n[2],p=n[5],_=n[8],x=s[0],m=s[3],u=s[6],g=s[1],E=s[4],v=s[7],C=s[2],P=s[5],L=s[8];return r[0]=o*x+a*g+c*C,r[3]=o*m+a*E+c*P,r[6]=o*u+a*v+c*L,r[1]=l*x+h*g+f*C,r[4]=l*m+h*E+f*P,r[7]=l*u+h*v+f*L,r[2]=d*x+p*g+_*C,r[5]=d*m+p*E+_*P,r[8]=d*u+p*v+_*L,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8];return t*o*h-t*a*l-n*r*h+n*a*c+s*r*l-s*o*c}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8],f=h*o-a*l,d=a*c-h*r,p=l*r-o*c,_=t*f+n*d+s*p;if(_===0)return this.set(0,0,0,0,0,0,0,0,0);const x=1/_;return e[0]=f*x,e[1]=(s*l-h*n)*x,e[2]=(a*n-s*o)*x,e[3]=d*x,e[4]=(h*t-s*c)*x,e[5]=(s*r-a*t)*x,e[6]=p*x,e[7]=(n*c-l*t)*x,e[8]=(o*t-n*r)*x,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,o,a){const c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*o+l*a)+o+e,-s*l,s*c,-s*(-l*o+c*a)+a+t,0,0,1),this}scale(e,t){return this.premultiply(Jr.makeScale(e,t)),this}rotate(e){return this.premultiply(Jr.makeRotation(-e)),this}translate(e,t){return this.premultiply(Jr.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const Jr=new Ke;function qc(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Lr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Iu(){const i=Lr("canvas");return i.style.display="block",i}const pl={};function Fs(i){i in pl||(pl[i]=!0,console.warn(i))}function Uu(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}const ml=new Ke().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),gl=new Ke().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Nu(){const i={enabled:!0,workingColorSpace:ss,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===gt&&(s.r=Bn(s.r),s.g=Bn(s.g),s.b=Bn(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===gt&&(s.r=ji(s.r),s.g=ji(s.g),s.b=ji(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===xn?Rr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return Fs("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return Fs("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[ss]:{primaries:e,whitePoint:n,transfer:Rr,toXYZ:ml,fromXYZ:gl,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:en},outputColorSpaceConfig:{drawingBufferColorSpace:en}},[en]:{primaries:e,whitePoint:n,transfer:gt,toXYZ:ml,fromXYZ:gl,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:en}}}),i}const ht=Nu();function Bn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function ji(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let Ci;class Fu{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Ci===void 0&&(Ci=Lr("canvas")),Ci.width=e.width,Ci.height=e.height;const s=Ci.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=Ci}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=Lr("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Bn(r[o]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Bn(t[n]/255)*255):t[n]=Bn(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let Ou=0;class Ha{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Ou++}),this.uuid=On(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Zr(s[o].image)):r.push(Zr(s[o]))}else r=Zr(s);n.url=r}return t||(e.images[this.uuid]=n),n}}function Zr(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Fu.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let Bu=0;const Kr=new I;class zt extends ls{constructor(e=zt.DEFAULT_IMAGE,t=zt.DEFAULT_MAPPING,n=mi,s=mi,r=bn,o=gi,a=vn,c=An,l=zt.DEFAULT_ANISOTROPY,h=xn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Bu++}),this.uuid=On(),this.name="",this.source=new Ha(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new fe(0,0),this.repeat=new fe(1,1),this.center=new fe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ke,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Kr).x}get height(){return this.source.getSize(Kr).y}get depth(){return this.source.getSize(Kr).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const t in e){const n=e[t];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){console.warn(`THREE.Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Fc)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Ls:e.x=e.x-Math.floor(e.x);break;case mi:e.x=e.x<0?0:1;break;case qo:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Ls:e.y=e.y-Math.floor(e.y);break;case mi:e.y=e.y<0?0:1;break;case qo:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}zt.DEFAULT_IMAGE=null;zt.DEFAULT_MAPPING=Fc;zt.DEFAULT_ANISOTROPY=1;class xt{constructor(e=0,t=0,n=0,s=1){xt.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*n+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r;const c=e.elements,l=c[0],h=c[4],f=c[8],d=c[1],p=c[5],_=c[9],x=c[2],m=c[6],u=c[10];if(Math.abs(h-d)<.01&&Math.abs(f-x)<.01&&Math.abs(_-m)<.01){if(Math.abs(h+d)<.1&&Math.abs(f+x)<.1&&Math.abs(_+m)<.1&&Math.abs(l+p+u-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const E=(l+1)/2,v=(p+1)/2,C=(u+1)/2,P=(h+d)/4,L=(f+x)/4,w=(_+m)/4;return E>v&&E>C?E<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(E),s=P/n,r=L/n):v>C?v<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(v),n=P/s,r=w/s):C<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(C),n=L/r,s=w/r),this.set(n,s,r,t),this}let g=Math.sqrt((m-_)*(m-_)+(f-x)*(f-x)+(d-h)*(d-h));return Math.abs(g)<.001&&(g=1),this.x=(m-_)/g,this.y=(f-x)/g,this.z=(d-h)/g,this.w=Math.acos((l+p+u-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=nt(this.x,e.x,t.x),this.y=nt(this.y,e.y,t.y),this.z=nt(this.z,e.z,t.z),this.w=nt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=nt(this.x,e,t),this.y=nt(this.y,e,t),this.z=nt(this.z,e,t),this.w=nt(this.w,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(nt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class zu extends ls{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:bn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new xt(0,0,e,t),this.scissorTest=!1,this.viewport=new xt(0,0,e,t);const s={width:e,height:t,depth:n.depth},r=new zt(s);this.textures=[];const o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(e={}){const t={minFilter:bn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isArrayTexture=this.textures[s].image.depth>1;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const s=Object.assign({},e.textures[t].image);this.textures[t].source=new Ha(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Si extends zu{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class Yc extends zt{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=rn,this.minFilter=rn,this.wrapR=mi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class ku extends zt{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=rn,this.minFilter=rn,this.wrapR=mi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class bi{constructor(e=new I(1/0,1/0,1/0),t=new I(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(dn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(dn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=dn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,dn):dn.fromBufferAttribute(r,o),dn.applyMatrix4(e.matrixWorld),this.expandByPoint(dn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Xs.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Xs.copy(n.boundingBox)),Xs.applyMatrix4(e.matrixWorld),this.union(Xs)}const s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,dn),dn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(us),qs.subVectors(this.max,us),Ri.subVectors(e.a,us),Pi.subVectors(e.b,us),Li.subVectors(e.c,us),kn.subVectors(Pi,Ri),Hn.subVectors(Li,Pi),si.subVectors(Ri,Li);let t=[0,-kn.z,kn.y,0,-Hn.z,Hn.y,0,-si.z,si.y,kn.z,0,-kn.x,Hn.z,0,-Hn.x,si.z,0,-si.x,-kn.y,kn.x,0,-Hn.y,Hn.x,0,-si.y,si.x,0];return!jr(t,Ri,Pi,Li,qs)||(t=[1,0,0,0,1,0,0,0,1],!jr(t,Ri,Pi,Li,qs))?!1:(Ys.crossVectors(kn,Hn),t=[Ys.x,Ys.y,Ys.z],jr(t,Ri,Pi,Li,qs))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,dn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(dn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Pn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Pn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Pn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Pn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Pn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Pn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Pn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Pn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Pn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const Pn=[new I,new I,new I,new I,new I,new I,new I,new I],dn=new I,Xs=new bi,Ri=new I,Pi=new I,Li=new I,kn=new I,Hn=new I,si=new I,us=new I,qs=new I,Ys=new I,ri=new I;function jr(i,e,t,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){ri.fromArray(i,r);const a=s.x*Math.abs(ri.x)+s.y*Math.abs(ri.y)+s.z*Math.abs(ri.z),c=e.dot(ri),l=t.dot(ri),h=n.dot(ri);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>a)return!1}return!0}const Hu=new bi,fs=new I,Qr=new I;class wi{constructor(e=new I,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):Hu.setFromPoints(e).getCenter(n);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;fs.subVectors(e,this.center);const t=fs.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(fs,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Qr.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(fs.copy(e.center).add(Qr)),this.expandByPoint(fs.copy(e.center).sub(Qr))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}const Ln=new I,eo=new I,$s=new I,Gn=new I,to=new I,Js=new I,no=new I;class Ga{constructor(e=new I,t=new I(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Ln)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=Ln.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Ln.copy(this.origin).addScaledVector(this.direction,t),Ln.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){eo.copy(e).add(t).multiplyScalar(.5),$s.copy(t).sub(e).normalize(),Gn.copy(this.origin).sub(eo);const r=e.distanceTo(t)*.5,o=-this.direction.dot($s),a=Gn.dot(this.direction),c=-Gn.dot($s),l=Gn.lengthSq(),h=Math.abs(1-o*o);let f,d,p,_;if(h>0)if(f=o*c-a,d=o*a-c,_=r*h,f>=0)if(d>=-_)if(d<=_){const x=1/h;f*=x,d*=x,p=f*(f+o*d+2*a)+d*(o*f+d+2*c)+l}else d=r,f=Math.max(0,-(o*d+a)),p=-f*f+d*(d+2*c)+l;else d=-r,f=Math.max(0,-(o*d+a)),p=-f*f+d*(d+2*c)+l;else d<=-_?(f=Math.max(0,-(-o*r+a)),d=f>0?-r:Math.min(Math.max(-r,-c),r),p=-f*f+d*(d+2*c)+l):d<=_?(f=0,d=Math.min(Math.max(-r,-c),r),p=d*(d+2*c)+l):(f=Math.max(0,-(o*r+a)),d=f>0?r:Math.min(Math.max(-r,-c),r),p=-f*f+d*(d+2*c)+l);else d=o>0?-r:r,f=Math.max(0,-(o*d+a)),p=-f*f+d*(d+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,f),s&&s.copy(eo).addScaledVector($s,d),p}intersectSphere(e,t){Ln.subVectors(e.center,this.origin);const n=Ln.dot(this.direction),s=Ln.dot(Ln)-n*n,r=e.radius*e.radius;if(s>r)return null;const o=Math.sqrt(r-s),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,o,a,c;const l=1/this.direction.x,h=1/this.direction.y,f=1/this.direction.z,d=this.origin;return l>=0?(n=(e.min.x-d.x)*l,s=(e.max.x-d.x)*l):(n=(e.max.x-d.x)*l,s=(e.min.x-d.x)*l),h>=0?(r=(e.min.y-d.y)*h,o=(e.max.y-d.y)*h):(r=(e.max.y-d.y)*h,o=(e.min.y-d.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),f>=0?(a=(e.min.z-d.z)*f,c=(e.max.z-d.z)*f):(a=(e.max.z-d.z)*f,c=(e.min.z-d.z)*f),n>c||a>s)||((a>n||n!==n)&&(n=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,Ln)!==null}intersectTriangle(e,t,n,s,r){to.subVectors(t,e),Js.subVectors(n,e),no.crossVectors(to,Js);let o=this.direction.dot(no),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;Gn.subVectors(this.origin,e);const c=a*this.direction.dot(Js.crossVectors(Gn,Js));if(c<0)return null;const l=a*this.direction.dot(to.cross(Gn));if(l<0||c+l>o)return null;const h=-a*Gn.dot(no);return h<0?null:this.at(h/o,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class lt{constructor(e,t,n,s,r,o,a,c,l,h,f,d,p,_,x,m){lt.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,c,l,h,f,d,p,_,x,m)}set(e,t,n,s,r,o,a,c,l,h,f,d,p,_,x,m){const u=this.elements;return u[0]=e,u[4]=t,u[8]=n,u[12]=s,u[1]=r,u[5]=o,u[9]=a,u[13]=c,u[2]=l,u[6]=h,u[10]=f,u[14]=d,u[3]=p,u[7]=_,u[11]=x,u[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new lt().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){const t=this.elements,n=e.elements,s=1/Di.setFromMatrixColumn(e,0).length(),r=1/Di.setFromMatrixColumn(e,1).length(),o=1/Di.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,s=e.y,r=e.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),f=Math.sin(r);if(e.order==="XYZ"){const d=o*h,p=o*f,_=a*h,x=a*f;t[0]=c*h,t[4]=-c*f,t[8]=l,t[1]=p+_*l,t[5]=d-x*l,t[9]=-a*c,t[2]=x-d*l,t[6]=_+p*l,t[10]=o*c}else if(e.order==="YXZ"){const d=c*h,p=c*f,_=l*h,x=l*f;t[0]=d+x*a,t[4]=_*a-p,t[8]=o*l,t[1]=o*f,t[5]=o*h,t[9]=-a,t[2]=p*a-_,t[6]=x+d*a,t[10]=o*c}else if(e.order==="ZXY"){const d=c*h,p=c*f,_=l*h,x=l*f;t[0]=d-x*a,t[4]=-o*f,t[8]=_+p*a,t[1]=p+_*a,t[5]=o*h,t[9]=x-d*a,t[2]=-o*l,t[6]=a,t[10]=o*c}else if(e.order==="ZYX"){const d=o*h,p=o*f,_=a*h,x=a*f;t[0]=c*h,t[4]=_*l-p,t[8]=d*l+x,t[1]=c*f,t[5]=x*l+d,t[9]=p*l-_,t[2]=-l,t[6]=a*c,t[10]=o*c}else if(e.order==="YZX"){const d=o*c,p=o*l,_=a*c,x=a*l;t[0]=c*h,t[4]=x-d*f,t[8]=_*f+p,t[1]=f,t[5]=o*h,t[9]=-a*h,t[2]=-l*h,t[6]=p*f+_,t[10]=d-x*f}else if(e.order==="XZY"){const d=o*c,p=o*l,_=a*c,x=a*l;t[0]=c*h,t[4]=-f,t[8]=l*h,t[1]=d*f+x,t[5]=o*h,t[9]=p*f-_,t[2]=_*f-p,t[6]=a*h,t[10]=x*f+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Gu,e,Vu)}lookAt(e,t,n){const s=this.elements;return jt.subVectors(e,t),jt.lengthSq()===0&&(jt.z=1),jt.normalize(),Vn.crossVectors(n,jt),Vn.lengthSq()===0&&(Math.abs(n.z)===1?jt.x+=1e-4:jt.z+=1e-4,jt.normalize(),Vn.crossVectors(n,jt)),Vn.normalize(),Zs.crossVectors(jt,Vn),s[0]=Vn.x,s[4]=Zs.x,s[8]=jt.x,s[1]=Vn.y,s[5]=Zs.y,s[9]=jt.y,s[2]=Vn.z,s[6]=Zs.z,s[10]=jt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],h=n[1],f=n[5],d=n[9],p=n[13],_=n[2],x=n[6],m=n[10],u=n[14],g=n[3],E=n[7],v=n[11],C=n[15],P=s[0],L=s[4],w=s[8],M=s[12],y=s[1],T=s[5],R=s[9],D=s[13],N=s[2],O=s[6],G=s[10],q=s[14],z=s[3],K=s[7],ae=s[11],ge=s[15];return r[0]=o*P+a*y+c*N+l*z,r[4]=o*L+a*T+c*O+l*K,r[8]=o*w+a*R+c*G+l*ae,r[12]=o*M+a*D+c*q+l*ge,r[1]=h*P+f*y+d*N+p*z,r[5]=h*L+f*T+d*O+p*K,r[9]=h*w+f*R+d*G+p*ae,r[13]=h*M+f*D+d*q+p*ge,r[2]=_*P+x*y+m*N+u*z,r[6]=_*L+x*T+m*O+u*K,r[10]=_*w+x*R+m*G+u*ae,r[14]=_*M+x*D+m*q+u*ge,r[3]=g*P+E*y+v*N+C*z,r[7]=g*L+E*T+v*O+C*K,r[11]=g*w+E*R+v*G+C*ae,r[15]=g*M+E*D+v*q+C*ge,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],o=e[1],a=e[5],c=e[9],l=e[13],h=e[2],f=e[6],d=e[10],p=e[14],_=e[3],x=e[7],m=e[11],u=e[15];return _*(+r*c*f-s*l*f-r*a*d+n*l*d+s*a*p-n*c*p)+x*(+t*c*p-t*l*d+r*o*d-s*o*p+s*l*h-r*c*h)+m*(+t*l*f-t*a*p-r*o*f+n*o*p+r*a*h-n*l*h)+u*(-s*a*h-t*c*f+t*a*d+s*o*f-n*o*d+n*c*h)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8],f=e[9],d=e[10],p=e[11],_=e[12],x=e[13],m=e[14],u=e[15],g=f*m*l-x*d*l+x*c*p-a*m*p-f*c*u+a*d*u,E=_*d*l-h*m*l-_*c*p+o*m*p+h*c*u-o*d*u,v=h*x*l-_*f*l+_*a*p-o*x*p-h*a*u+o*f*u,C=_*f*c-h*x*c-_*a*d+o*x*d+h*a*m-o*f*m,P=t*g+n*E+s*v+r*C;if(P===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const L=1/P;return e[0]=g*L,e[1]=(x*d*r-f*m*r-x*s*p+n*m*p+f*s*u-n*d*u)*L,e[2]=(a*m*r-x*c*r+x*s*l-n*m*l-a*s*u+n*c*u)*L,e[3]=(f*c*r-a*d*r-f*s*l+n*d*l+a*s*p-n*c*p)*L,e[4]=E*L,e[5]=(h*m*r-_*d*r+_*s*p-t*m*p-h*s*u+t*d*u)*L,e[6]=(_*c*r-o*m*r-_*s*l+t*m*l+o*s*u-t*c*u)*L,e[7]=(o*d*r-h*c*r+h*s*l-t*d*l-o*s*p+t*c*p)*L,e[8]=v*L,e[9]=(_*f*r-h*x*r-_*n*p+t*x*p+h*n*u-t*f*u)*L,e[10]=(o*x*r-_*a*r+_*n*l-t*x*l-o*n*u+t*a*u)*L,e[11]=(h*a*r-o*f*r-h*n*l+t*f*l+o*n*p-t*a*p)*L,e[12]=C*L,e[13]=(h*x*s-_*f*s+_*n*d-t*x*d-h*n*m+t*f*m)*L,e[14]=(_*a*s-o*x*s-_*n*c+t*x*c+o*n*m-t*a*m)*L,e[15]=(o*f*s-h*a*s+h*n*c-t*f*c-o*n*d+t*a*d)*L,this}scale(e){const t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),s=Math.sin(t),r=1-n,o=e.x,a=e.y,c=e.z,l=r*o,h=r*a;return this.set(l*o+n,l*a-s*c,l*c+s*a,0,l*a+s*c,h*a+n,h*c-s*o,0,l*c-s*a,h*c+s*o,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,o){return this.set(1,n,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){const s=this.elements,r=t._x,o=t._y,a=t._z,c=t._w,l=r+r,h=o+o,f=a+a,d=r*l,p=r*h,_=r*f,x=o*h,m=o*f,u=a*f,g=c*l,E=c*h,v=c*f,C=n.x,P=n.y,L=n.z;return s[0]=(1-(x+u))*C,s[1]=(p+v)*C,s[2]=(_-E)*C,s[3]=0,s[4]=(p-v)*P,s[5]=(1-(d+u))*P,s[6]=(m+g)*P,s[7]=0,s[8]=(_+E)*L,s[9]=(m-g)*L,s[10]=(1-(d+x))*L,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){const s=this.elements;let r=Di.set(s[0],s[1],s[2]).length();const o=Di.set(s[4],s[5],s[6]).length(),a=Di.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],pn.copy(this);const l=1/r,h=1/o,f=1/a;return pn.elements[0]*=l,pn.elements[1]*=l,pn.elements[2]*=l,pn.elements[4]*=h,pn.elements[5]*=h,pn.elements[6]*=h,pn.elements[8]*=f,pn.elements[9]*=f,pn.elements[10]*=f,t.setFromRotationMatrix(pn),n.x=r,n.y=o,n.z=a,this}makePerspective(e,t,n,s,r,o,a=Tn,c=!1){const l=this.elements,h=2*r/(t-e),f=2*r/(n-s),d=(t+e)/(t-e),p=(n+s)/(n-s);let _,x;if(c)_=r/(o-r),x=o*r/(o-r);else if(a===Tn)_=-(o+r)/(o-r),x=-2*o*r/(o-r);else if(a===Pr)_=-o/(o-r),x=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=h,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=f,l[9]=p,l[13]=0,l[2]=0,l[6]=0,l[10]=_,l[14]=x,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,s,r,o,a=Tn,c=!1){const l=this.elements,h=2/(t-e),f=2/(n-s),d=-(t+e)/(t-e),p=-(n+s)/(n-s);let _,x;if(c)_=1/(o-r),x=o/(o-r);else if(a===Tn)_=-2/(o-r),x=-(o+r)/(o-r);else if(a===Pr)_=-1/(o-r),x=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=h,l[4]=0,l[8]=0,l[12]=d,l[1]=0,l[5]=f,l[9]=0,l[13]=p,l[2]=0,l[6]=0,l[10]=_,l[14]=x,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}}const Di=new I,pn=new lt,Gu=new I(0,0,0),Vu=new I(1,1,1),Vn=new I,Zs=new I,jt=new I,_l=new lt,xl=new En;class Wt{constructor(e=0,t=0,n=0,s=Wt.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const s=e.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],h=s[9],f=s[2],d=s[6],p=s[10];switch(t){case"XYZ":this._y=Math.asin(nt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(d,l),this._z=0);break;case"YXZ":this._x=Math.asin(-nt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,p),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(nt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-f,p),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-nt(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(d,p),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(nt(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(a,p));break;case"XZY":this._z=Math.asin(-nt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return _l.makeRotationFromQuaternion(e),this.setFromRotationMatrix(_l,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return xl.setFromEuler(this),this.setFromQuaternion(xl,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Wt.DEFAULT_ORDER="XYZ";class $c{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let Wu=0;const vl=new I,Ii=new En,Dn=new lt,Ks=new I,ds=new I,Xu=new I,qu=new En,yl=new I(1,0,0),Ml=new I(0,1,0),Sl=new I(0,0,1),El={type:"added"},Yu={type:"removed"},Ui={type:"childadded",child:null},io={type:"childremoved",child:null};class Lt extends ls{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Wu++}),this.uuid=On(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Lt.DEFAULT_UP.clone();const e=new I,t=new Wt,n=new En,s=new I(1,1,1);function r(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new lt},normalMatrix:{value:new Ke}}),this.matrix=new lt,this.matrixWorld=new lt,this.matrixAutoUpdate=Lt.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Lt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new $c,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Ii.setFromAxisAngle(e,t),this.quaternion.multiply(Ii),this}rotateOnWorldAxis(e,t){return Ii.setFromAxisAngle(e,t),this.quaternion.premultiply(Ii),this}rotateX(e){return this.rotateOnAxis(yl,e)}rotateY(e){return this.rotateOnAxis(Ml,e)}rotateZ(e){return this.rotateOnAxis(Sl,e)}translateOnAxis(e,t){return vl.copy(e).applyQuaternion(this.quaternion),this.position.add(vl.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(yl,e)}translateY(e){return this.translateOnAxis(Ml,e)}translateZ(e){return this.translateOnAxis(Sl,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Dn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Ks.copy(e):Ks.set(e,t,n);const s=this.parent;this.updateWorldMatrix(!0,!1),ds.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Dn.lookAt(ds,Ks,this.up):Dn.lookAt(Ks,ds,this.up),this.quaternion.setFromRotationMatrix(Dn),s&&(Dn.extractRotation(s.matrixWorld),Ii.setFromRotationMatrix(Dn),this.quaternion.premultiply(Ii.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(El),Ui.child=e,this.dispatchEvent(Ui),Ui.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Yu),io.child=e,this.dispatchEvent(io),io.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Dn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Dn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Dn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(El),Ui.child=e,this.dispatchEvent(Ui),Ui.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){const o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ds,e,Xu),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ds,qu,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){const n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const c=a.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){const f=c[l];r(e.shapes,f)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(e.materials,this.material[c]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){const c=this.animations[a];s.animations.push(r(e.animations,c))}}if(t){const a=o(e.geometries),c=o(e.materials),l=o(e.textures),h=o(e.images),f=o(e.shapes),d=o(e.skeletons),p=o(e.animations),_=o(e.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),f.length>0&&(n.shapes=f),d.length>0&&(n.skeletons=d),p.length>0&&(n.animations=p),_.length>0&&(n.nodes=_)}return n.object=s,n;function o(a){const c=[];for(const l in a){const h=a[l];delete h.metadata,c.push(h)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const s=e.children[n];this.add(s.clone())}return this}}Lt.DEFAULT_UP=new I(0,1,0);Lt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Lt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const mn=new I,In=new I,so=new I,Un=new I,Ni=new I,Fi=new I,bl=new I,ro=new I,oo=new I,ao=new I,lo=new xt,co=new xt,ho=new xt;class un{constructor(e=new I,t=new I,n=new I){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),mn.subVectors(e,t),s.cross(mn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){mn.subVectors(s,t),In.subVectors(n,t),so.subVectors(e,t);const o=mn.dot(mn),a=mn.dot(In),c=mn.dot(so),l=In.dot(In),h=In.dot(so),f=o*l-a*a;if(f===0)return r.set(0,0,0),null;const d=1/f,p=(l*c-a*h)*d,_=(o*h-a*c)*d;return r.set(1-p-_,_,p)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,Un)===null?!1:Un.x>=0&&Un.y>=0&&Un.x+Un.y<=1}static getInterpolation(e,t,n,s,r,o,a,c){return this.getBarycoord(e,t,n,s,Un)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Un.x),c.addScaledVector(o,Un.y),c.addScaledVector(a,Un.z),c)}static getInterpolatedAttribute(e,t,n,s,r,o){return lo.setScalar(0),co.setScalar(0),ho.setScalar(0),lo.fromBufferAttribute(e,t),co.fromBufferAttribute(e,n),ho.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(lo,r.x),o.addScaledVector(co,r.y),o.addScaledVector(ho,r.z),o}static isFrontFacing(e,t,n,s){return mn.subVectors(n,t),In.subVectors(e,t),mn.cross(In).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return mn.subVectors(this.c,this.b),In.subVectors(this.a,this.b),mn.cross(In).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return un.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return un.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return un.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return un.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return un.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,s=this.b,r=this.c;let o,a;Ni.subVectors(s,n),Fi.subVectors(r,n),ro.subVectors(e,n);const c=Ni.dot(ro),l=Fi.dot(ro);if(c<=0&&l<=0)return t.copy(n);oo.subVectors(e,s);const h=Ni.dot(oo),f=Fi.dot(oo);if(h>=0&&f<=h)return t.copy(s);const d=c*f-h*l;if(d<=0&&c>=0&&h<=0)return o=c/(c-h),t.copy(n).addScaledVector(Ni,o);ao.subVectors(e,r);const p=Ni.dot(ao),_=Fi.dot(ao);if(_>=0&&p<=_)return t.copy(r);const x=p*l-c*_;if(x<=0&&l>=0&&_<=0)return a=l/(l-_),t.copy(n).addScaledVector(Fi,a);const m=h*_-p*f;if(m<=0&&f-h>=0&&p-_>=0)return bl.subVectors(r,s),a=(f-h)/(f-h+(p-_)),t.copy(s).addScaledVector(bl,a);const u=1/(m+x+d);return o=x*u,a=d*u,t.copy(n).addScaledVector(Ni,o).addScaledVector(Fi,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}const Jc={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Wn={h:0,s:0,l:0},js={h:0,s:0,l:0};function uo(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}class Ue{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=en){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,ht.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=ht.workingColorSpace){return this.r=e,this.g=t,this.b=n,ht.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=ht.workingColorSpace){if(e=Du(e,1),t=nt(t,0,1),n=nt(n,0,1),t===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+t):n+t-n*t,o=2*n-r;this.r=uo(o,r,e+1/3),this.g=uo(o,r,e),this.b=uo(o,r,e-1/3)}return ht.colorSpaceToWorking(this,s),this}setStyle(e,t=en){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=en){const n=Jc[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Bn(e.r),this.g=Bn(e.g),this.b=Bn(e.b),this}copyLinearToSRGB(e){return this.r=ji(e.r),this.g=ji(e.g),this.b=ji(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=en){return ht.workingToColorSpace(Ft.copy(this),e),Math.round(nt(Ft.r*255,0,255))*65536+Math.round(nt(Ft.g*255,0,255))*256+Math.round(nt(Ft.b*255,0,255))}getHexString(e=en){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=ht.workingColorSpace){ht.workingToColorSpace(Ft.copy(this),t);const n=Ft.r,s=Ft.g,r=Ft.b,o=Math.max(n,s,r),a=Math.min(n,s,r);let c,l;const h=(a+o)/2;if(a===o)c=0,l=0;else{const f=o-a;switch(l=h<=.5?f/(o+a):f/(2-o-a),o){case n:c=(s-r)/f+(s<r?6:0);break;case s:c=(r-n)/f+2;break;case r:c=(n-s)/f+4;break}c/=6}return e.h=c,e.s=l,e.l=h,e}getRGB(e,t=ht.workingColorSpace){return ht.workingToColorSpace(Ft.copy(this),t),e.r=Ft.r,e.g=Ft.g,e.b=Ft.b,e}getStyle(e=en){ht.workingToColorSpace(Ft.copy(this),e);const t=Ft.r,n=Ft.g,s=Ft.b;return e!==en?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Wn),this.setHSL(Wn.h+e,Wn.s+t,Wn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Wn),e.getHSL(js);const n=Yr(Wn.h,js.h,t),s=Yr(Wn.s,js.s,t),r=Yr(Wn.l,js.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Ft=new Ue;Ue.NAMES=Jc;let $u=0;class ei extends ls{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:$u++}),this.uuid=On(),this.name="",this.type="Material",this.blending=Ki,this.side=jn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Fo,this.blendDst=Oo,this.blendEquation=fi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ue(0,0,0),this.blendAlpha=0,this.depthFunc=ts,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=ul,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ai,this.stencilZFail=Ai,this.stencilZPass=Ai,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Ki&&(n.blending=this.blending),this.side!==jn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Fo&&(n.blendSrc=this.blendSrc),this.blendDst!==Oo&&(n.blendDst=this.blendDst),this.blendEquation!==fi&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==ts&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==ul&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ai&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Ai&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Ai&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){const o=[];for(const a in r){const c=r[a];delete c.metadata,o.push(c)}return o}if(t){const r=s(e.textures),o=s(e.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}class ot extends ei{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ue(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Wt,this.combine=Uc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const Rt=new I,Qs=new fe;let Ju=0;class Yt{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Ju++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Ma,this.updateRanges=[],this.gpuType=wn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Qs.fromBufferAttribute(this,t),Qs.applyMatrix3(e),this.setXY(t,Qs.x,Qs.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Rt.fromBufferAttribute(this,t),Rt.applyMatrix3(e),this.setXYZ(t,Rt.x,Rt.y,Rt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Rt.fromBufferAttribute(this,t),Rt.applyMatrix4(e),this.setXYZ(t,Rt.x,Rt.y,Rt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Rt.fromBufferAttribute(this,t),Rt.applyNormalMatrix(e),this.setXYZ(t,Rt.x,Rt.y,Rt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Rt.fromBufferAttribute(this,t),Rt.transformDirection(e),this.setXYZ(t,Rt.x,Rt.y,Rt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Sn(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=_t(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Sn(t,this.array)),t}setX(e,t){return this.normalized&&(t=_t(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Sn(t,this.array)),t}setY(e,t){return this.normalized&&(t=_t(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Sn(t,this.array)),t}setZ(e,t){return this.normalized&&(t=_t(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Sn(t,this.array)),t}setW(e,t){return this.normalized&&(t=_t(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=_t(t,this.array),n=_t(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=_t(t,this.array),n=_t(n,this.array),s=_t(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=_t(t,this.array),n=_t(n,this.array),s=_t(s,this.array),r=_t(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Ma&&(e.usage=this.usage),e}}class Zc extends Yt{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class Kc extends Yt{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class pt extends Yt{constructor(e,t,n){super(new Float32Array(e),t,n)}}let Zu=0;const ln=new lt,fo=new Lt,Oi=new I,Qt=new bi,ps=new bi,Ut=new I;class Ct extends ls{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Zu++}),this.uuid=On(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(qc(e)?Kc:Zc)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Ke().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return ln.makeRotationFromQuaternion(e),this.applyMatrix4(ln),this}rotateX(e){return ln.makeRotationX(e),this.applyMatrix4(ln),this}rotateY(e){return ln.makeRotationY(e),this.applyMatrix4(ln),this}rotateZ(e){return ln.makeRotationZ(e),this.applyMatrix4(ln),this}translate(e,t,n){return ln.makeTranslation(e,t,n),this.applyMatrix4(ln),this}scale(e,t,n){return ln.makeScale(e,t,n),this.applyMatrix4(ln),this}lookAt(e){return fo.lookAt(e),fo.updateMatrix(),this.applyMatrix4(fo.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Oi).negate(),this.translate(Oi.x,Oi.y,Oi.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const n=[];for(let s=0,r=e.length;s<r;s++){const o=e[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new pt(n,3))}else{const n=Math.min(e.length,t.count);for(let s=0;s<n;s++){const r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new bi);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new I(-1/0,-1/0,-1/0),new I(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){const r=t[n];Qt.setFromBufferAttribute(r),this.morphTargetsRelative?(Ut.addVectors(this.boundingBox.min,Qt.min),this.boundingBox.expandByPoint(Ut),Ut.addVectors(this.boundingBox.max,Qt.max),this.boundingBox.expandByPoint(Ut)):(this.boundingBox.expandByPoint(Qt.min),this.boundingBox.expandByPoint(Qt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new wi);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new I,1/0);return}if(e){const n=this.boundingSphere.center;if(Qt.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){const a=t[r];ps.setFromBufferAttribute(a),this.morphTargetsRelative?(Ut.addVectors(Qt.min,ps.min),Qt.expandByPoint(Ut),Ut.addVectors(Qt.max,ps.max),Qt.expandByPoint(Ut)):(Qt.expandByPoint(ps.min),Qt.expandByPoint(ps.max))}Qt.getCenter(n);let s=0;for(let r=0,o=e.count;r<o;r++)Ut.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(Ut));if(t)for(let r=0,o=t.length;r<o;r++){const a=t[r],c=this.morphTargetsRelative;for(let l=0,h=a.count;l<h;l++)Ut.fromBufferAttribute(a,l),c&&(Oi.fromBufferAttribute(e,l),Ut.add(Oi)),s=Math.max(s,n.distanceToSquared(Ut))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Yt(new Float32Array(4*n.count),4));const o=this.getAttribute("tangent"),a=[],c=[];for(let w=0;w<n.count;w++)a[w]=new I,c[w]=new I;const l=new I,h=new I,f=new I,d=new fe,p=new fe,_=new fe,x=new I,m=new I;function u(w,M,y){l.fromBufferAttribute(n,w),h.fromBufferAttribute(n,M),f.fromBufferAttribute(n,y),d.fromBufferAttribute(r,w),p.fromBufferAttribute(r,M),_.fromBufferAttribute(r,y),h.sub(l),f.sub(l),p.sub(d),_.sub(d);const T=1/(p.x*_.y-_.x*p.y);isFinite(T)&&(x.copy(h).multiplyScalar(_.y).addScaledVector(f,-p.y).multiplyScalar(T),m.copy(f).multiplyScalar(p.x).addScaledVector(h,-_.x).multiplyScalar(T),a[w].add(x),a[M].add(x),a[y].add(x),c[w].add(m),c[M].add(m),c[y].add(m))}let g=this.groups;g.length===0&&(g=[{start:0,count:e.count}]);for(let w=0,M=g.length;w<M;++w){const y=g[w],T=y.start,R=y.count;for(let D=T,N=T+R;D<N;D+=3)u(e.getX(D+0),e.getX(D+1),e.getX(D+2))}const E=new I,v=new I,C=new I,P=new I;function L(w){C.fromBufferAttribute(s,w),P.copy(C);const M=a[w];E.copy(M),E.sub(C.multiplyScalar(C.dot(M))).normalize(),v.crossVectors(P,M);const T=v.dot(c[w])<0?-1:1;o.setXYZW(w,E.x,E.y,E.z,T)}for(let w=0,M=g.length;w<M;++w){const y=g[w],T=y.start,R=y.count;for(let D=T,N=T+R;D<N;D+=3)L(e.getX(D+0)),L(e.getX(D+1)),L(e.getX(D+2))}}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Yt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,p=n.count;d<p;d++)n.setXYZ(d,0,0,0);const s=new I,r=new I,o=new I,a=new I,c=new I,l=new I,h=new I,f=new I;if(e)for(let d=0,p=e.count;d<p;d+=3){const _=e.getX(d+0),x=e.getX(d+1),m=e.getX(d+2);s.fromBufferAttribute(t,_),r.fromBufferAttribute(t,x),o.fromBufferAttribute(t,m),h.subVectors(o,r),f.subVectors(s,r),h.cross(f),a.fromBufferAttribute(n,_),c.fromBufferAttribute(n,x),l.fromBufferAttribute(n,m),a.add(h),c.add(h),l.add(h),n.setXYZ(_,a.x,a.y,a.z),n.setXYZ(x,c.x,c.y,c.z),n.setXYZ(m,l.x,l.y,l.z)}else for(let d=0,p=t.count;d<p;d+=3)s.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),o.fromBufferAttribute(t,d+2),h.subVectors(o,r),f.subVectors(s,r),h.cross(f),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Ut.fromBufferAttribute(e,t),Ut.normalize(),e.setXYZ(t,Ut.x,Ut.y,Ut.z)}toNonIndexed(){function e(a,c){const l=a.array,h=a.itemSize,f=a.normalized,d=new l.constructor(c.length*h);let p=0,_=0;for(let x=0,m=c.length;x<m;x++){a.isInterleavedBufferAttribute?p=c[x]*a.data.stride+a.offset:p=c[x]*h;for(let u=0;u<h;u++)d[_++]=l[p++]}return new Yt(d,h,f)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new Ct,n=this.index.array,s=this.attributes;for(const a in s){const c=s[a],l=e(c,n);t.setAttribute(a,l)}const r=this.morphAttributes;for(const a in r){const c=[],l=r[a];for(let h=0,f=l.length;h<f;h++){const d=l[h],p=e(d,n);c.push(p)}t.morphAttributes[a]=c}t.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let a=0,c=o.length;a<c;a++){const l=o[a];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const c in n){const l=n[c];e.data.attributes[c]=l.toJSON(e.data)}const s={};let r=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],h=[];for(let f=0,d=l.length;f<d;f++){const p=l[f];h.push(p.toJSON(e.data))}h.length>0&&(s[c]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));const a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone());const s=e.attributes;for(const l in s){const h=s[l];this.setAttribute(l,h.clone(t))}const r=e.morphAttributes;for(const l in r){const h=[],f=r[l];for(let d=0,p=f.length;d<p;d++)h.push(f[d].clone(t));this.morphAttributes[l]=h}this.morphTargetsRelative=e.morphTargetsRelative;const o=e.groups;for(let l=0,h=o.length;l<h;l++){const f=o[l];this.addGroup(f.start,f.count,f.materialIndex)}const a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());const c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const wl=new lt,oi=new Ga,er=new wi,Tl=new I,tr=new I,nr=new I,ir=new I,po=new I,sr=new I,Al=new I,rr=new I;class De extends Lt{constructor(e=new Ct,t=new ot){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){const n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(s,e);const a=this.morphTargetInfluences;if(r&&a){sr.set(0,0,0);for(let c=0,l=r.length;c<l;c++){const h=a[c],f=r[c];h!==0&&(po.fromBufferAttribute(f,e),o?sr.addScaledVector(po,h):sr.addScaledVector(po.sub(t),h))}t.add(sr)}return t}raycast(e,t){const n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),er.copy(n.boundingSphere),er.applyMatrix4(r),oi.copy(e.ray).recast(e.near),!(er.containsPoint(oi.origin)===!1&&(oi.intersectSphere(er,Tl)===null||oi.origin.distanceToSquared(Tl)>(e.far-e.near)**2))&&(wl.copy(r).invert(),oi.copy(e.ray).applyMatrix4(wl),!(n.boundingBox!==null&&oi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,oi)))}_computeIntersections(e,t,n){let s;const r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,f=r.attributes.normal,d=r.groups,p=r.drawRange;if(a!==null)if(Array.isArray(o))for(let _=0,x=d.length;_<x;_++){const m=d[_],u=o[m.materialIndex],g=Math.max(m.start,p.start),E=Math.min(a.count,Math.min(m.start+m.count,p.start+p.count));for(let v=g,C=E;v<C;v+=3){const P=a.getX(v),L=a.getX(v+1),w=a.getX(v+2);s=or(this,u,e,n,l,h,f,P,L,w),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{const _=Math.max(0,p.start),x=Math.min(a.count,p.start+p.count);for(let m=_,u=x;m<u;m+=3){const g=a.getX(m),E=a.getX(m+1),v=a.getX(m+2);s=or(this,o,e,n,l,h,f,g,E,v),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let _=0,x=d.length;_<x;_++){const m=d[_],u=o[m.materialIndex],g=Math.max(m.start,p.start),E=Math.min(c.count,Math.min(m.start+m.count,p.start+p.count));for(let v=g,C=E;v<C;v+=3){const P=v,L=v+1,w=v+2;s=or(this,u,e,n,l,h,f,P,L,w),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{const _=Math.max(0,p.start),x=Math.min(c.count,p.start+p.count);for(let m=_,u=x;m<u;m+=3){const g=m,E=m+1,v=m+2;s=or(this,o,e,n,l,h,f,g,E,v),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}}function Ku(i,e,t,n,s,r,o,a){let c;if(e.side===qt?c=n.intersectTriangle(o,r,s,!0,a):c=n.intersectTriangle(s,r,o,e.side===jn,a),c===null)return null;rr.copy(a),rr.applyMatrix4(i.matrixWorld);const l=t.ray.origin.distanceTo(rr);return l<t.near||l>t.far?null:{distance:l,point:rr.clone(),object:i}}function or(i,e,t,n,s,r,o,a,c,l){i.getVertexPosition(a,tr),i.getVertexPosition(c,nr),i.getVertexPosition(l,ir);const h=Ku(i,e,t,n,tr,nr,ir,Al);if(h){const f=new I;un.getBarycoord(Al,tr,nr,ir,f),s&&(h.uv=un.getInterpolatedAttribute(s,a,c,l,f,new fe)),r&&(h.uv1=un.getInterpolatedAttribute(r,a,c,l,f,new fe)),o&&(h.normal=un.getInterpolatedAttribute(o,a,c,l,f,new I),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const d={a,b:c,c:l,normal:new I,materialIndex:0};un.getNormal(tr,nr,ir,d.normal),h.face=d,h.barycoord=f}return h}class ti extends Ct{constructor(e=1,t=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};const a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);const c=[],l=[],h=[],f=[];let d=0,p=0;_("z","y","x",-1,-1,n,t,e,o,r,0),_("z","y","x",1,-1,n,t,-e,o,r,1),_("x","z","y",1,1,e,n,t,s,o,2),_("x","z","y",1,-1,e,n,-t,s,o,3),_("x","y","z",1,-1,e,t,n,s,r,4),_("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new pt(l,3)),this.setAttribute("normal",new pt(h,3)),this.setAttribute("uv",new pt(f,2));function _(x,m,u,g,E,v,C,P,L,w,M){const y=v/L,T=C/w,R=v/2,D=C/2,N=P/2,O=L+1,G=w+1;let q=0,z=0;const K=new I;for(let ae=0;ae<G;ae++){const ge=ae*T-D;for(let Oe=0;Oe<O;Oe++){const qe=Oe*y-R;K[x]=qe*g,K[m]=ge*E,K[u]=N,l.push(K.x,K.y,K.z),K[x]=0,K[m]=0,K[u]=P>0?1:-1,h.push(K.x,K.y,K.z),f.push(Oe/L),f.push(1-ae/w),q+=1}}for(let ae=0;ae<w;ae++)for(let ge=0;ge<L;ge++){const Oe=d+ge+O*ae,qe=d+ge+O*(ae+1),Je=d+(ge+1)+O*(ae+1),Ze=d+(ge+1)+O*ae;c.push(Oe,qe,Ze),c.push(qe,Je,Ze),z+=6}a.addGroup(p,z,M),p+=z,d+=q}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ti(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}function rs(i){const e={};for(const t in i){e[t]={};for(const n in i[t]){const s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function Gt(i){const e={};for(let t=0;t<i.length;t++){const n=rs(i[t]);for(const s in n)e[s]=n[s]}return e}function ju(i){const e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function jc(i){const e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:ht.workingColorSpace}const Qu={clone:rs,merge:Gt};var ef=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,tf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Qn extends ei{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ef,this.fragmentShader=tf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=rs(e.uniforms),this.uniformsGroups=ju(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const s in this.uniforms){const o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}}class Qc extends Lt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new lt,this.projectionMatrix=new lt,this.projectionMatrixInverse=new lt,this.coordinateSystem=Tn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const Xn=new I,Cl=new fe,Rl=new fe;class Jt extends Qc{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=Sa*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(qr*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Sa*2*Math.atan(Math.tan(qr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Xn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Xn.x,Xn.y).multiplyScalar(-e/Xn.z),Xn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Xn.x,Xn.y).multiplyScalar(-e/Xn.z)}getViewSize(e,t){return this.getViewBounds(e,Cl,Rl),t.subVectors(Rl,Cl)}setViewOffset(e,t,n,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(qr*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s;const o=this.view;if(this.view!==null&&this.view.enabled){const c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,t-=o.offsetY*n/l,s*=o.width/c,n*=o.height/l}const a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}const Bi=-90,zi=1;class nf extends Lt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new Jt(Bi,zi,e,t);s.layers=this.layers,this.add(s);const r=new Jt(Bi,zi,e,t);r.layers=this.layers,this.add(r);const o=new Jt(Bi,zi,e,t);o.layers=this.layers,this.add(o);const a=new Jt(Bi,zi,e,t);a.layers=this.layers,this.add(a);const c=new Jt(Bi,zi,e,t);c.layers=this.layers,this.add(c);const l=new Jt(Bi,zi,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,s,r,o,a,c]=t;for(const l of t)this.remove(l);if(e===Tn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===Pr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,o,a,c,l,h]=this.children,f=e.getRenderTarget(),d=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),_=e.xr.enabled;e.xr.enabled=!1;const x=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,r),e.setRenderTarget(n,1,s),e.render(t,o),e.setRenderTarget(n,2,s),e.render(t,a),e.setRenderTarget(n,3,s),e.render(t,c),e.setRenderTarget(n,4,s),e.render(t,l),n.texture.generateMipmaps=x,e.setRenderTarget(n,5,s),e.render(t,h),e.setRenderTarget(f,d,p),e.xr.enabled=_,n.texture.needsPMREMUpdate=!0}}class eh extends zt{constructor(e=[],t=ns,n,s,r,o,a,c,l,h){super(e,t,n,s,r,o,a,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class sf extends Si{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new eh(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new ti(5,5,5),r=new Qn({name:"CubemapFromEquirect",uniforms:rs(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:qt,blending:Jn});r.uniforms.tEquirect.value=t;const o=new De(s,r),a=t.minFilter;return t.minFilter===gi&&(t.minFilter=bn),new nf(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){const r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,s);e.setRenderTarget(r)}}class Xt extends Lt{constructor(){super(),this.isGroup=!0,this.type="Group"}}const rf={type:"move"};class mo{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Xt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Xt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new I,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new I),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Xt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new I,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new I),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,o=null;const a=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){o=!0;for(const x of e.hand.values()){const m=t.getJointPose(x,n),u=this._getHandJoint(l,x);m!==null&&(u.matrix.fromArray(m.transform.matrix),u.matrix.decompose(u.position,u.rotation,u.scale),u.matrixWorldNeedsUpdate=!0,u.jointRadius=m.radius),u.visible=m!==null}const h=l.joints["index-finger-tip"],f=l.joints["thumb-tip"],d=h.position.distanceTo(f.position),p=.02,_=.005;l.inputState.pinching&&d>p+_?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&d<=p-_&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(rf)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new Xt;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}class Va{constructor(e,t=1,n=1e3){this.isFog=!0,this.name="",this.color=new Ue(e),this.near=t,this.far=n}clone(){return new Va(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class of extends Lt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Wt,this.environmentIntensity=1,this.environmentRotation=new Wt,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}}class af{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Ma,this.updateRanges=[],this.version=0,this.uuid=On()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=On()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=On()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const Ht=new I;class Dr{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Ht.fromBufferAttribute(this,t),Ht.applyMatrix4(e),this.setXYZ(t,Ht.x,Ht.y,Ht.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Ht.fromBufferAttribute(this,t),Ht.applyNormalMatrix(e),this.setXYZ(t,Ht.x,Ht.y,Ht.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Ht.fromBufferAttribute(this,t),Ht.transformDirection(e),this.setXYZ(t,Ht.x,Ht.y,Ht.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=Sn(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=_t(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=_t(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=_t(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=_t(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=_t(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=Sn(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=Sn(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=Sn(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=Sn(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=_t(t,this.array),n=_t(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=_t(t,this.array),n=_t(n,this.array),s=_t(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=_t(t,this.array),n=_t(n,this.array),s=_t(s,this.array),r=_t(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new Yt(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new Dr(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}class _i extends ei{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Ue(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}let ki;const ms=new I,Hi=new I,Gi=new I,Vi=new fe,gs=new fe,th=new lt,ar=new I,_s=new I,lr=new I,Pl=new fe,go=new fe,Ll=new fe;class $i extends Lt{constructor(e=new _i){if(super(),this.isSprite=!0,this.type="Sprite",ki===void 0){ki=new Ct;const t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new af(t,5);ki.setIndex([0,1,2,0,2,3]),ki.setAttribute("position",new Dr(n,3,0,!1)),ki.setAttribute("uv",new Dr(n,2,3,!1))}this.geometry=ki,this.material=e,this.center=new fe(.5,.5),this.count=1}raycast(e,t){e.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Hi.setFromMatrixScale(this.matrixWorld),th.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),Gi.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Hi.multiplyScalar(-Gi.z);const n=this.material.rotation;let s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));const o=this.center;cr(ar.set(-.5,-.5,0),Gi,o,Hi,s,r),cr(_s.set(.5,-.5,0),Gi,o,Hi,s,r),cr(lr.set(.5,.5,0),Gi,o,Hi,s,r),Pl.set(0,0),go.set(1,0),Ll.set(1,1);let a=e.ray.intersectTriangle(ar,_s,lr,!1,ms);if(a===null&&(cr(_s.set(-.5,.5,0),Gi,o,Hi,s,r),go.set(0,1),a=e.ray.intersectTriangle(ar,lr,_s,!1,ms),a===null))return;const c=e.ray.origin.distanceTo(ms);c<e.near||c>e.far||t.push({distance:c,point:ms.clone(),uv:un.getInterpolation(ms,ar,_s,lr,Pl,go,Ll,new fe),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}}function cr(i,e,t,n,s,r){Vi.subVectors(i,t).addScalar(.5).multiply(n),s!==void 0?(gs.x=r*Vi.x-s*Vi.y,gs.y=s*Vi.x+r*Vi.y):gs.copy(Vi),i.copy(e),i.x+=gs.x,i.y+=gs.y,i.applyMatrix4(th)}class lf extends zt{constructor(e=null,t=1,n=1,s,r,o,a,c,l=rn,h=rn,f,d){super(null,o,a,c,l,h,s,r,f,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Dl extends Yt{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const Wi=new lt,Il=new lt,hr=[],Ul=new bi,cf=new lt,xs=new De,vs=new wi;class ft extends De{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Dl(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,cf)}computeBoundingBox(){const e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new bi),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Wi),Ul.copy(e.boundingBox).applyMatrix4(Wi),this.boundingBox.union(Ul)}computeBoundingSphere(){const e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new wi),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Wi),vs.copy(e.boundingSphere).applyMatrix4(Wi),this.boundingSphere.union(vs)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){const n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=e*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(e,t){const n=this.matrixWorld,s=this.count;if(xs.geometry=this.geometry,xs.material=this.material,xs.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),vs.copy(this.boundingSphere),vs.applyMatrix4(n),e.ray.intersectsSphere(vs)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Wi),Il.multiplyMatrices(n,Wi),xs.matrixWorld=Il,xs.raycast(e,hr);for(let o=0,a=hr.length;o<a;o++){const c=hr[o];c.instanceId=r,c.object=this,t.push(c)}hr.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Dl(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){const n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new lf(new Float32Array(s*this.count),s,this.count,Oa,wn));const r=this.morphTexture.source.data.data;let o=0;for(let l=0;l<n.length;l++)o+=n[l];const a=this.geometry.morphTargetsRelative?1:1-o,c=s*e;r[c]=a,r.set(n,c+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const _o=new I,hf=new I,uf=new Ke;class hi{constructor(e=new I(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const s=_o.subVectors(n,t).cross(hf.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){const n=e.delta(_o),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||uf.getNormalMatrix(e),s=this.coplanarPoint(_o).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const ai=new wi,ff=new fe(.5,.5),ur=new I;class Wa{constructor(e=new hi,t=new hi,n=new hi,s=new hi,r=new hi,o=new hi){this.planes=[e,t,n,s,r,o]}set(e,t,n,s,r,o){const a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Tn,n=!1){const s=this.planes,r=e.elements,o=r[0],a=r[1],c=r[2],l=r[3],h=r[4],f=r[5],d=r[6],p=r[7],_=r[8],x=r[9],m=r[10],u=r[11],g=r[12],E=r[13],v=r[14],C=r[15];if(s[0].setComponents(l-o,p-h,u-_,C-g).normalize(),s[1].setComponents(l+o,p+h,u+_,C+g).normalize(),s[2].setComponents(l+a,p+f,u+x,C+E).normalize(),s[3].setComponents(l-a,p-f,u-x,C-E).normalize(),n)s[4].setComponents(c,d,m,v).normalize(),s[5].setComponents(l-c,p-d,u-m,C-v).normalize();else if(s[4].setComponents(l-c,p-d,u-m,C-v).normalize(),t===Tn)s[5].setComponents(l+c,p+d,u+m,C+v).normalize();else if(t===Pr)s[5].setComponents(c,d,m,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),ai.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),ai.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(ai)}intersectsSprite(e){ai.center.set(0,0,0);const t=ff.distanceTo(e.center);return ai.radius=.7071067811865476+t,ai.applyMatrix4(e.matrixWorld),this.intersectsSphere(ai)}intersectsSphere(e){const t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const s=t[n];if(ur.x=s.normal.x>0?e.max.x:e.min.x,ur.y=s.normal.y>0?e.max.y:e.min.y,ur.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(ur)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class nh extends ei{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Ue(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}}const Ir=new I,Ur=new I,Nl=new lt,ys=new Ga,fr=new wi,xo=new I,Fl=new I;class df extends Lt{constructor(e=new Ct,t=new nh){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)Ir.fromBufferAttribute(t,s-1),Ur.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=Ir.distanceTo(Ur);e.setAttribute("lineDistance",new pt(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){const n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),fr.copy(n.boundingSphere),fr.applyMatrix4(s),fr.radius+=r,e.ray.intersectsSphere(fr)===!1)return;Nl.copy(s).invert(),ys.copy(e.ray).applyMatrix4(Nl);const a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=this.isLineSegments?2:1,h=n.index,d=n.attributes.position;if(h!==null){const p=Math.max(0,o.start),_=Math.min(h.count,o.start+o.count);for(let x=p,m=_-1;x<m;x+=l){const u=h.getX(x),g=h.getX(x+1),E=dr(this,e,ys,c,u,g,x);E&&t.push(E)}if(this.isLineLoop){const x=h.getX(_-1),m=h.getX(p),u=dr(this,e,ys,c,x,m,_-1);u&&t.push(u)}}else{const p=Math.max(0,o.start),_=Math.min(d.count,o.start+o.count);for(let x=p,m=_-1;x<m;x+=l){const u=dr(this,e,ys,c,x,x+1,x);u&&t.push(u)}if(this.isLineLoop){const x=dr(this,e,ys,c,_-1,p,_-1);x&&t.push(x)}}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}}function dr(i,e,t,n,s,r,o){const a=i.geometry.attributes.position;if(Ir.fromBufferAttribute(a,s),Ur.fromBufferAttribute(a,r),t.distanceSqToSegment(Ir,Ur,xo,Fl)>n)return;xo.applyMatrix4(i.matrixWorld);const l=e.ray.origin.distanceTo(xo);if(!(l<e.near||l>e.far))return{distance:l,point:Fl.clone().applyMatrix4(i.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:i}}const Ol=new I,Bl=new I;class pf extends df{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)Ol.fromBufferAttribute(t,s),Bl.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+Ol.distanceTo(Bl);e.setAttribute("lineDistance",new pt(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class ih extends ei{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ue(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}const zl=new lt,Ea=new Ga,pr=new wi,mr=new I;class mf extends Lt{constructor(e=new Ct,t=new ih){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){const n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),pr.copy(n.boundingSphere),pr.applyMatrix4(s),pr.radius+=r,e.ray.intersectsSphere(pr)===!1)return;zl.copy(s).invert(),Ea.copy(e.ray).applyMatrix4(zl);const a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=n.index,f=n.attributes.position;if(l!==null){const d=Math.max(0,o.start),p=Math.min(l.count,o.start+o.count);for(let _=d,x=p;_<x;_++){const m=l.getX(_);mr.fromBufferAttribute(f,m),kl(mr,m,c,s,e,t,this)}}else{const d=Math.max(0,o.start),p=Math.min(f.count,o.start+o.count);for(let _=d,x=p;_<x;_++)mr.fromBufferAttribute(f,_),kl(mr,_,c,s,e,t,this)}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}}function kl(i,e,t,n,s,r,o){const a=Ea.distanceSqToPoint(i);if(a<t){const c=new I;Ea.closestPointToPoint(i,c),c.applyMatrix4(n);const l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(a),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}class sh extends zt{constructor(e,t,n,s,r,o,a,c,l){super(e,t,n,s,r,o,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}}class rh extends zt{constructor(e,t,n=Mi,s,r,o,a=rn,c=rn,l,h=Us,f=1){if(h!==Us&&h!==Ns)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const d={width:e,height:t,depth:f};super(d,s,r,o,a,c,h,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Ha(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}class oh extends zt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class tn extends Ct{constructor(e=1,t=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:s},t=Math.max(3,t);const r=[],o=[],a=[],c=[],l=new I,h=new fe;o.push(0,0,0),a.push(0,0,1),c.push(.5,.5);for(let f=0,d=3;f<=t;f++,d+=3){const p=n+f/t*s;l.x=e*Math.cos(p),l.y=e*Math.sin(p),o.push(l.x,l.y,l.z),a.push(0,0,1),h.x=(o[d]/e+1)/2,h.y=(o[d+1]/e+1)/2,c.push(h.x,h.y)}for(let f=1;f<=t;f++)r.push(f,f+1,0);this.setIndex(r),this.setAttribute("position",new pt(o,3)),this.setAttribute("normal",new pt(a,3)),this.setAttribute("uv",new pt(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new tn(e.radius,e.segments,e.thetaStart,e.thetaLength)}}class Bt extends Ct{constructor(e=1,t=1,n=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};const l=this;s=Math.floor(s),r=Math.floor(r);const h=[],f=[],d=[],p=[];let _=0;const x=[],m=n/2;let u=0;g(),o===!1&&(e>0&&E(!0),t>0&&E(!1)),this.setIndex(h),this.setAttribute("position",new pt(f,3)),this.setAttribute("normal",new pt(d,3)),this.setAttribute("uv",new pt(p,2));function g(){const v=new I,C=new I;let P=0;const L=(t-e)/n;for(let w=0;w<=r;w++){const M=[],y=w/r,T=y*(t-e)+e;for(let R=0;R<=s;R++){const D=R/s,N=D*c+a,O=Math.sin(N),G=Math.cos(N);C.x=T*O,C.y=-y*n+m,C.z=T*G,f.push(C.x,C.y,C.z),v.set(O,L,G).normalize(),d.push(v.x,v.y,v.z),p.push(D,1-y),M.push(_++)}x.push(M)}for(let w=0;w<s;w++)for(let M=0;M<r;M++){const y=x[M][w],T=x[M+1][w],R=x[M+1][w+1],D=x[M][w+1];(e>0||M!==0)&&(h.push(y,T,D),P+=3),(t>0||M!==r-1)&&(h.push(T,R,D),P+=3)}l.addGroup(u,P,0),u+=P}function E(v){const C=_,P=new fe,L=new I;let w=0;const M=v===!0?e:t,y=v===!0?1:-1;for(let R=1;R<=s;R++)f.push(0,m*y,0),d.push(0,y,0),p.push(.5,.5),_++;const T=_;for(let R=0;R<=s;R++){const N=R/s*c+a,O=Math.cos(N),G=Math.sin(N);L.x=M*G,L.y=m*y,L.z=M*O,f.push(L.x,L.y,L.z),d.push(0,y,0),P.x=O*.5+.5,P.y=G*.5*y+.5,p.push(P.x,P.y),_++}for(let R=0;R<s;R++){const D=C+R,N=T+R;v===!0?h.push(N,N+1,D):h.push(N+1,N,D),w+=3}l.addGroup(u,w,v===!0?1:2),u+=w}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Bt(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class Nr extends Bt{constructor(e=1,t=1,n=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,e,t,n,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(e){return new Nr(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class zr extends Ct{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};const r=[],o=[];a(s),l(n),h(),this.setAttribute("position",new pt(r,3)),this.setAttribute("normal",new pt(r.slice(),3)),this.setAttribute("uv",new pt(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(g){const E=new I,v=new I,C=new I;for(let P=0;P<t.length;P+=3)p(t[P+0],E),p(t[P+1],v),p(t[P+2],C),c(E,v,C,g)}function c(g,E,v,C){const P=C+1,L=[];for(let w=0;w<=P;w++){L[w]=[];const M=g.clone().lerp(v,w/P),y=E.clone().lerp(v,w/P),T=P-w;for(let R=0;R<=T;R++)R===0&&w===P?L[w][R]=M:L[w][R]=M.clone().lerp(y,R/T)}for(let w=0;w<P;w++)for(let M=0;M<2*(P-w)-1;M++){const y=Math.floor(M/2);M%2===0?(d(L[w][y+1]),d(L[w+1][y]),d(L[w][y])):(d(L[w][y+1]),d(L[w+1][y+1]),d(L[w+1][y]))}}function l(g){const E=new I;for(let v=0;v<r.length;v+=3)E.x=r[v+0],E.y=r[v+1],E.z=r[v+2],E.normalize().multiplyScalar(g),r[v+0]=E.x,r[v+1]=E.y,r[v+2]=E.z}function h(){const g=new I;for(let E=0;E<r.length;E+=3){g.x=r[E+0],g.y=r[E+1],g.z=r[E+2];const v=m(g)/2/Math.PI+.5,C=u(g)/Math.PI+.5;o.push(v,1-C)}_(),f()}function f(){for(let g=0;g<o.length;g+=6){const E=o[g+0],v=o[g+2],C=o[g+4],P=Math.max(E,v,C),L=Math.min(E,v,C);P>.9&&L<.1&&(E<.2&&(o[g+0]+=1),v<.2&&(o[g+2]+=1),C<.2&&(o[g+4]+=1))}}function d(g){r.push(g.x,g.y,g.z)}function p(g,E){const v=g*3;E.x=e[v+0],E.y=e[v+1],E.z=e[v+2]}function _(){const g=new I,E=new I,v=new I,C=new I,P=new fe,L=new fe,w=new fe;for(let M=0,y=0;M<r.length;M+=9,y+=6){g.set(r[M+0],r[M+1],r[M+2]),E.set(r[M+3],r[M+4],r[M+5]),v.set(r[M+6],r[M+7],r[M+8]),P.set(o[y+0],o[y+1]),L.set(o[y+2],o[y+3]),w.set(o[y+4],o[y+5]),C.copy(g).add(E).add(v).divideScalar(3);const T=m(C);x(P,y+0,g,T),x(L,y+2,E,T),x(w,y+4,v,T)}}function x(g,E,v,C){C<0&&g.x===1&&(o[E]=g.x-1),v.x===0&&v.z===0&&(o[E]=C/2/Math.PI+.5)}function m(g){return Math.atan2(g.z,-g.x)}function u(g){return Math.atan2(-g.y,Math.sqrt(g.x*g.x+g.z*g.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new zr(e.vertices,e.indices,e.radius,e.details)}}class Cn{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(e,t){const n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){const t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){const t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){const e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const t=[];let n,s=this.getPoint(0),r=0;t.push(0);for(let o=1;o<=e;o++)n=this.getPoint(o/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){const n=this.getLengths();let s=0;const r=n.length;let o;t?o=t:o=e*n[r-1];let a=0,c=r-1,l;for(;a<=c;)if(s=Math.floor(a+(c-a)/2),l=n[s]-o,l<0)a=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,n[s]===o)return s/(r-1);const h=n[s],d=n[s+1]-h,p=(o-h)/d;return(s+p)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);const o=this.getPoint(s),a=this.getPoint(r),c=t||(o.isVector2?new fe:new I);return c.copy(a).sub(o).normalize(),c}getTangentAt(e,t){const n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){const n=new I,s=[],r=[],o=[],a=new I,c=new lt;for(let p=0;p<=e;p++){const _=p/e;s[p]=this.getTangentAt(_,new I)}r[0]=new I,o[0]=new I;let l=Number.MAX_VALUE;const h=Math.abs(s[0].x),f=Math.abs(s[0].y),d=Math.abs(s[0].z);h<=l&&(l=h,n.set(1,0,0)),f<=l&&(l=f,n.set(0,1,0)),d<=l&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let p=1;p<=e;p++){if(r[p]=r[p-1].clone(),o[p]=o[p-1].clone(),a.crossVectors(s[p-1],s[p]),a.length()>Number.EPSILON){a.normalize();const _=Math.acos(nt(s[p-1].dot(s[p]),-1,1));r[p].applyMatrix4(c.makeRotationAxis(a,_))}o[p].crossVectors(s[p],r[p])}if(t===!0){let p=Math.acos(nt(r[0].dot(r[e]),-1,1));p/=e,s[0].dot(a.crossVectors(r[0],r[e]))>0&&(p=-p);for(let _=1;_<=e;_++)r[_].applyMatrix4(c.makeRotationAxis(s[_],p*_)),o[_].crossVectors(s[_],r[_])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){const e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}}class Xa extends Cn{constructor(e=0,t=0,n=1,s=1,r=0,o=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=c}getPoint(e,t=new fe){const n=t,s=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);const a=this.aStartAngle+e*r;let c=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){const h=Math.cos(this.aRotation),f=Math.sin(this.aRotation),d=c-this.aX,p=l-this.aY;c=d*h-p*f+this.aX,l=d*f+p*h+this.aY}return n.set(c,l)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){const e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}}class gf extends Xa{constructor(e,t,n,s,r,o){super(e,t,n,n,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}}function qa(){let i=0,e=0,t=0,n=0;function s(r,o,a,c){i=r,e=a,t=-3*r+3*o-2*a-c,n=2*r-2*o+a+c}return{initCatmullRom:function(r,o,a,c,l){s(o,a,l*(a-r),l*(c-o))},initNonuniformCatmullRom:function(r,o,a,c,l,h,f){let d=(o-r)/l-(a-r)/(l+h)+(a-o)/h,p=(a-o)/h-(c-o)/(h+f)+(c-a)/f;d*=h,p*=h,s(o,a,d,p)},calc:function(r){const o=r*r,a=o*r;return i+e*r+t*o+n*a}}}const gr=new I,vo=new qa,yo=new qa,Mo=new qa;class _f extends Cn{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new I){const n=t,s=this.points,r=s.length,o=(r-(this.closed?0:1))*e;let a=Math.floor(o),c=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:c===0&&a===r-1&&(a=r-2,c=1);let l,h;this.closed||a>0?l=s[(a-1)%r]:(gr.subVectors(s[0],s[1]).add(s[0]),l=gr);const f=s[a%r],d=s[(a+1)%r];if(this.closed||a+2<r?h=s[(a+2)%r]:(gr.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=gr),this.curveType==="centripetal"||this.curveType==="chordal"){const p=this.curveType==="chordal"?.5:.25;let _=Math.pow(l.distanceToSquared(f),p),x=Math.pow(f.distanceToSquared(d),p),m=Math.pow(d.distanceToSquared(h),p);x<1e-4&&(x=1),_<1e-4&&(_=x),m<1e-4&&(m=x),vo.initNonuniformCatmullRom(l.x,f.x,d.x,h.x,_,x,m),yo.initNonuniformCatmullRom(l.y,f.y,d.y,h.y,_,x,m),Mo.initNonuniformCatmullRom(l.z,f.z,d.z,h.z,_,x,m)}else this.curveType==="catmullrom"&&(vo.initCatmullRom(l.x,f.x,d.x,h.x,this.tension),yo.initCatmullRom(l.y,f.y,d.y,h.y,this.tension),Mo.initCatmullRom(l.z,f.z,d.z,h.z,this.tension));return n.set(vo.calc(c),yo.calc(c),Mo.calc(c)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){const s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const s=e.points[t];this.points.push(new I().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}}function Hl(i,e,t,n,s){const r=(n-e)*.5,o=(s-t)*.5,a=i*i,c=i*a;return(2*t-2*n+r+o)*c+(-3*t+3*n-2*r-o)*a+r*i+t}function xf(i,e){const t=1-i;return t*t*e}function vf(i,e){return 2*(1-i)*i*e}function yf(i,e){return i*i*e}function ws(i,e,t,n){return xf(i,e)+vf(i,t)+yf(i,n)}function Mf(i,e){const t=1-i;return t*t*t*e}function Sf(i,e){const t=1-i;return 3*t*t*i*e}function Ef(i,e){return 3*(1-i)*i*i*e}function bf(i,e){return i*i*i*e}function Ts(i,e,t,n,s){return Mf(i,e)+Sf(i,t)+Ef(i,n)+bf(i,s)}class ah extends Cn{constructor(e=new fe,t=new fe,n=new fe,s=new fe){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new fe){const n=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Ts(e,s.x,r.x,o.x,a.x),Ts(e,s.y,r.y,o.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class wf extends Cn{constructor(e=new I,t=new I,n=new I,s=new I){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new I){const n=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Ts(e,s.x,r.x,o.x,a.x),Ts(e,s.y,r.y,o.y,a.y),Ts(e,s.z,r.z,o.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class lh extends Cn{constructor(e=new fe,t=new fe){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new fe){const n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new fe){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Tf extends Cn{constructor(e=new I,t=new I){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new I){const n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new I){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class ch extends Cn{constructor(e=new fe,t=new fe,n=new fe){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new fe){const n=t,s=this.v0,r=this.v1,o=this.v2;return n.set(ws(e,s.x,r.x,o.x),ws(e,s.y,r.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Af extends Cn{constructor(e=new I,t=new I,n=new I){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new I){const n=t,s=this.v0,r=this.v1,o=this.v2;return n.set(ws(e,s.x,r.x,o.x),ws(e,s.y,r.y,o.y),ws(e,s.z,r.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class hh extends Cn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new fe){const n=t,s=this.points,r=(s.length-1)*e,o=Math.floor(r),a=r-o,c=s[o===0?o:o-1],l=s[o],h=s[o>s.length-2?s.length-1:o+1],f=s[o>s.length-3?s.length-1:o+2];return n.set(Hl(a,c.x,l.x,h.x,f.x),Hl(a,c.y,l.y,h.y,f.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const s=e.points[t];this.points.push(s.clone())}return this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){const s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const s=e.points[t];this.points.push(new fe().fromArray(s))}return this}}var ba=Object.freeze({__proto__:null,ArcCurve:gf,CatmullRomCurve3:_f,CubicBezierCurve:ah,CubicBezierCurve3:wf,EllipseCurve:Xa,LineCurve:lh,LineCurve3:Tf,QuadraticBezierCurve:ch,QuadraticBezierCurve3:Af,SplineCurve:hh});class Cf extends Cn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){const e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){const n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new ba[n](t,e))}return this}getPoint(e,t){const n=e*this.getLength(),s=this.getCurveLengths();let r=0;for(;r<s.length;){if(s[r]>=n){const o=s[r]-n,a=this.curves[r],c=a.getLength(),l=c===0?0:1-o/c;return a.getPointAt(l,t)}r++}return null}getLength(){const e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const e=[];let t=0;for(let n=0,s=this.curves.length;n<s;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){const t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){const t=[];let n;for(let s=0,r=this.curves;s<r.length;s++){const o=r[s],a=o.isEllipseCurve?e*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?e*o.points.length:e,c=o.getPoints(a);for(let l=0;l<c.length;l++){const h=c[l];n&&n.equals(h)||(t.push(h),n=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){const s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this}toJSON(){const e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){const s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){const s=e.curves[t];this.curves.push(new ba[s.type]().fromJSON(s))}return this}}class Gl extends Cf{constructor(e){super(),this.type="Path",this.currentPoint=new fe,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){const n=new lh(this.currentPoint.clone(),new fe(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,s){const r=new ch(this.currentPoint.clone(),new fe(e,t),new fe(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(e,t,n,s,r,o){const a=new ah(this.currentPoint.clone(),new fe(e,t),new fe(n,s),new fe(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(e){const t=[this.currentPoint.clone()].concat(e),n=new hh(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,s,r,o){const a=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(e+a,t+c,n,s,r,o),this}absarc(e,t,n,s,r,o){return this.absellipse(e,t,n,n,s,r,o),this}ellipse(e,t,n,s,r,o,a,c){const l=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+l,t+h,n,s,r,o,a,c),this}absellipse(e,t,n,s,r,o,a,c){const l=new Xa(e,t,n,s,r,o,a,c);if(this.curves.length>0){const f=l.getPoint(0);f.equals(this.currentPoint)||this.lineTo(f.x,f.y)}this.curves.push(l);const h=l.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){const e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}}class As extends Gl{constructor(e){super(e),this.uuid=On(),this.type="Shape",this.holes=[]}getPointsHoles(e){const t=[];for(let n=0,s=this.holes.length;n<s;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){const s=e.holes[t];this.holes.push(s.clone())}return this}toJSON(){const e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){const s=this.holes[t];e.holes.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){const s=e.holes[t];this.holes.push(new Gl().fromJSON(s))}return this}}function Rf(i,e,t=2){const n=e&&e.length,s=n?e[0]*t:i.length;let r=uh(i,0,s,t,!0);const o=[];if(!r||r.next===r.prev)return o;let a,c,l;if(n&&(r=Uf(i,e,r,t)),i.length>80*t){a=1/0,c=1/0;let h=-1/0,f=-1/0;for(let d=t;d<s;d+=t){const p=i[d],_=i[d+1];p<a&&(a=p),_<c&&(c=_),p>h&&(h=p),_>f&&(f=_)}l=Math.max(h-a,f-c),l=l!==0?32767/l:0}return Os(r,o,t,a,c,l,0),o}function uh(i,e,t,n,s){let r;if(s===Xf(i,e,t,n)>0)for(let o=e;o<t;o+=n)r=Vl(o/n|0,i[o],i[o+1],r);else for(let o=t-n;o>=e;o-=n)r=Vl(o/n|0,i[o],i[o+1],r);return r&&os(r,r.next)&&(zs(r),r=r.next),r}function Ei(i,e){if(!i)return i;e||(e=i);let t=i,n;do if(n=!1,!t.steiner&&(os(t,t.next)||bt(t.prev,t,t.next)===0)){if(zs(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function Os(i,e,t,n,s,r,o){if(!i)return;!o&&r&&zf(i,n,s,r);let a=i;for(;i.prev!==i.next;){const c=i.prev,l=i.next;if(r?Lf(i,n,s,r):Pf(i)){e.push(c.i,i.i,l.i),zs(i),i=l.next,a=l.next;continue}if(i=l,i===a){o?o===1?(i=Df(Ei(i),e),Os(i,e,t,n,s,r,2)):o===2&&If(i,e,t,n,s,r):Os(Ei(i),e,t,n,s,r,1);break}}}function Pf(i){const e=i.prev,t=i,n=i.next;if(bt(e,t,n)>=0)return!1;const s=e.x,r=t.x,o=n.x,a=e.y,c=t.y,l=n.y,h=Math.min(s,r,o),f=Math.min(a,c,l),d=Math.max(s,r,o),p=Math.max(a,c,l);let _=n.next;for(;_!==e;){if(_.x>=h&&_.x<=d&&_.y>=f&&_.y<=p&&Es(s,a,r,c,o,l,_.x,_.y)&&bt(_.prev,_,_.next)>=0)return!1;_=_.next}return!0}function Lf(i,e,t,n){const s=i.prev,r=i,o=i.next;if(bt(s,r,o)>=0)return!1;const a=s.x,c=r.x,l=o.x,h=s.y,f=r.y,d=o.y,p=Math.min(a,c,l),_=Math.min(h,f,d),x=Math.max(a,c,l),m=Math.max(h,f,d),u=wa(p,_,e,t,n),g=wa(x,m,e,t,n);let E=i.prevZ,v=i.nextZ;for(;E&&E.z>=u&&v&&v.z<=g;){if(E.x>=p&&E.x<=x&&E.y>=_&&E.y<=m&&E!==s&&E!==o&&Es(a,h,c,f,l,d,E.x,E.y)&&bt(E.prev,E,E.next)>=0||(E=E.prevZ,v.x>=p&&v.x<=x&&v.y>=_&&v.y<=m&&v!==s&&v!==o&&Es(a,h,c,f,l,d,v.x,v.y)&&bt(v.prev,v,v.next)>=0))return!1;v=v.nextZ}for(;E&&E.z>=u;){if(E.x>=p&&E.x<=x&&E.y>=_&&E.y<=m&&E!==s&&E!==o&&Es(a,h,c,f,l,d,E.x,E.y)&&bt(E.prev,E,E.next)>=0)return!1;E=E.prevZ}for(;v&&v.z<=g;){if(v.x>=p&&v.x<=x&&v.y>=_&&v.y<=m&&v!==s&&v!==o&&Es(a,h,c,f,l,d,v.x,v.y)&&bt(v.prev,v,v.next)>=0)return!1;v=v.nextZ}return!0}function Df(i,e){let t=i;do{const n=t.prev,s=t.next.next;!os(n,s)&&dh(n,t,t.next,s)&&Bs(n,s)&&Bs(s,n)&&(e.push(n.i,t.i,s.i),zs(t),zs(t.next),t=i=s),t=t.next}while(t!==i);return Ei(t)}function If(i,e,t,n,s,r){let o=i;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&Gf(o,a)){let c=ph(o,a);o=Ei(o,o.next),c=Ei(c,c.next),Os(o,e,t,n,s,r,0),Os(c,e,t,n,s,r,0);return}a=a.next}o=o.next}while(o!==i)}function Uf(i,e,t,n){const s=[];for(let r=0,o=e.length;r<o;r++){const a=e[r]*n,c=r<o-1?e[r+1]*n:i.length,l=uh(i,a,c,n,!1);l===l.next&&(l.steiner=!0),s.push(Hf(l))}s.sort(Nf);for(let r=0;r<s.length;r++)t=Ff(s[r],t);return t}function Nf(i,e){let t=i.x-e.x;if(t===0&&(t=i.y-e.y,t===0)){const n=(i.next.y-i.y)/(i.next.x-i.x),s=(e.next.y-e.y)/(e.next.x-e.x);t=n-s}return t}function Ff(i,e){const t=Of(i,e);if(!t)return e;const n=ph(t,i);return Ei(n,n.next),Ei(t,t.next)}function Of(i,e){let t=e;const n=i.x,s=i.y;let r=-1/0,o;if(os(i,t))return t;do{if(os(i,t.next))return t.next;if(s<=t.y&&s>=t.next.y&&t.next.y!==t.y){const f=t.x+(s-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(f<=n&&f>r&&(r=f,o=t.x<t.next.x?t:t.next,f===n))return o}t=t.next}while(t!==e);if(!o)return null;const a=o,c=o.x,l=o.y;let h=1/0;t=o;do{if(n>=t.x&&t.x>=c&&n!==t.x&&fh(s<l?n:r,s,c,l,s<l?r:n,s,t.x,t.y)){const f=Math.abs(s-t.y)/(n-t.x);Bs(t,i)&&(f<h||f===h&&(t.x>o.x||t.x===o.x&&Bf(o,t)))&&(o=t,h=f)}t=t.next}while(t!==a);return o}function Bf(i,e){return bt(i.prev,i,e.prev)<0&&bt(e.next,i,i.next)<0}function zf(i,e,t,n){let s=i;do s.z===0&&(s.z=wa(s.x,s.y,e,t,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,kf(s)}function kf(i){let e,t=1;do{let n=i,s;i=null;let r=null;for(e=0;n;){e++;let o=n,a=0;for(let l=0;l<t&&(a++,o=o.nextZ,!!o);l++);let c=t;for(;a>0||c>0&&o;)a!==0&&(c===0||!o||n.z<=o.z)?(s=n,n=n.nextZ,a--):(s=o,o=o.nextZ,c--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;n=o}r.nextZ=null,t*=2}while(e>1);return i}function wa(i,e,t,n,s){return i=(i-t)*s|0,e=(e-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,i|e<<1}function Hf(i){let e=i,t=i;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==i);return t}function fh(i,e,t,n,s,r,o,a){return(s-o)*(e-a)>=(i-o)*(r-a)&&(i-o)*(n-a)>=(t-o)*(e-a)&&(t-o)*(r-a)>=(s-o)*(n-a)}function Es(i,e,t,n,s,r,o,a){return!(i===o&&e===a)&&fh(i,e,t,n,s,r,o,a)}function Gf(i,e){return i.next.i!==e.i&&i.prev.i!==e.i&&!Vf(i,e)&&(Bs(i,e)&&Bs(e,i)&&Wf(i,e)&&(bt(i.prev,i,e.prev)||bt(i,e.prev,e))||os(i,e)&&bt(i.prev,i,i.next)>0&&bt(e.prev,e,e.next)>0)}function bt(i,e,t){return(e.y-i.y)*(t.x-e.x)-(e.x-i.x)*(t.y-e.y)}function os(i,e){return i.x===e.x&&i.y===e.y}function dh(i,e,t,n){const s=xr(bt(i,e,t)),r=xr(bt(i,e,n)),o=xr(bt(t,n,i)),a=xr(bt(t,n,e));return!!(s!==r&&o!==a||s===0&&_r(i,t,e)||r===0&&_r(i,n,e)||o===0&&_r(t,i,n)||a===0&&_r(t,e,n))}function _r(i,e,t){return e.x<=Math.max(i.x,t.x)&&e.x>=Math.min(i.x,t.x)&&e.y<=Math.max(i.y,t.y)&&e.y>=Math.min(i.y,t.y)}function xr(i){return i>0?1:i<0?-1:0}function Vf(i,e){let t=i;do{if(t.i!==i.i&&t.next.i!==i.i&&t.i!==e.i&&t.next.i!==e.i&&dh(t,t.next,i,e))return!0;t=t.next}while(t!==i);return!1}function Bs(i,e){return bt(i.prev,i,i.next)<0?bt(i,e,i.next)>=0&&bt(i,i.prev,e)>=0:bt(i,e,i.prev)<0||bt(i,i.next,e)<0}function Wf(i,e){let t=i,n=!1;const s=(i.x+e.x)/2,r=(i.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&s<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==i);return n}function ph(i,e){const t=Ta(i.i,i.x,i.y),n=Ta(e.i,e.x,e.y),s=i.next,r=e.prev;return i.next=e,e.prev=i,t.next=s,s.prev=t,n.next=t,t.prev=n,r.next=n,n.prev=r,n}function Vl(i,e,t,n){const s=Ta(i,e,t);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function zs(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function Ta(i,e,t){return{i,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Xf(i,e,t,n){let s=0;for(let r=e,o=t-n;r<t;r+=n)s+=(i[o]-i[r])*(i[r+1]+i[o+1]),o=r;return s}class qf{static triangulate(e,t,n=2){return Rf(e,t,n)}}class Fn{static area(e){const t=e.length;let n=0;for(let s=t-1,r=0;r<t;s=r++)n+=e[s].x*e[r].y-e[r].x*e[s].y;return n*.5}static isClockWise(e){return Fn.area(e)<0}static triangulateShape(e,t){const n=[],s=[],r=[];Wl(e),Xl(n,e);let o=e.length;t.forEach(Wl);for(let c=0;c<t.length;c++)s.push(o),o+=t[c].length,Xl(n,t[c]);const a=qf.triangulate(n,s);for(let c=0;c<a.length;c+=3)r.push(a.slice(c,c+3));return r}}function Wl(i){const e=i.length;e>2&&i[e-1].equals(i[0])&&i.pop()}function Xl(i,e){for(let t=0;t<e.length;t++)i.push(e[t].x),i.push(e[t].y)}class di extends Ct{constructor(e=new As([new fe(.5,.5),new fe(-.5,.5),new fe(-.5,-.5),new fe(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];const n=this,s=[],r=[];for(let a=0,c=e.length;a<c;a++){const l=e[a];o(l)}this.setAttribute("position",new pt(s,3)),this.setAttribute("uv",new pt(r,2)),this.computeVertexNormals();function o(a){const c=[],l=t.curveSegments!==void 0?t.curveSegments:12,h=t.steps!==void 0?t.steps:1,f=t.depth!==void 0?t.depth:1;let d=t.bevelEnabled!==void 0?t.bevelEnabled:!0,p=t.bevelThickness!==void 0?t.bevelThickness:.2,_=t.bevelSize!==void 0?t.bevelSize:p-.1,x=t.bevelOffset!==void 0?t.bevelOffset:0,m=t.bevelSegments!==void 0?t.bevelSegments:3;const u=t.extrudePath,g=t.UVGenerator!==void 0?t.UVGenerator:Yf;let E,v=!1,C,P,L,w;u&&(E=u.getSpacedPoints(h),v=!0,d=!1,C=u.computeFrenetFrames(h,!1),P=new I,L=new I,w=new I),d||(m=0,p=0,_=0,x=0);const M=a.extractPoints(l);let y=M.shape;const T=M.holes;if(!Fn.isClockWise(y)){y=y.reverse();for(let re=0,se=T.length;re<se;re++){const ee=T[re];Fn.isClockWise(ee)&&(T[re]=ee.reverse())}}function D(re){const ee=10000000000000001e-36;let Q=re[0];for(let Z=1;Z<=re.length;Z++){const X=Z%re.length,W=re[X],me=W.x-Q.x,ve=W.y-Q.y,A=me*me+ve*ve,S=Math.max(Math.abs(W.x),Math.abs(W.y),Math.abs(Q.x),Math.abs(Q.y)),B=ee*S*S;if(A<=B){re.splice(X,1),Z--;continue}Q=W}}D(y),T.forEach(D);const N=T.length,O=y;for(let re=0;re<N;re++){const se=T[re];y=y.concat(se)}function G(re,se,ee){return se||console.error("THREE.ExtrudeGeometry: vec does not exist"),re.clone().addScaledVector(se,ee)}const q=y.length;function z(re,se,ee){let Q,Z,X;const W=re.x-se.x,me=re.y-se.y,ve=ee.x-re.x,A=ee.y-re.y,S=W*W+me*me,B=W*A-me*ve;if(Math.abs(B)>Number.EPSILON){const V=Math.sqrt(S),te=Math.sqrt(ve*ve+A*A),Y=se.x-me/V,we=se.y+W/V,de=ee.x-A/te,Te=ee.y+ve/te,Ae=((de-Y)*A-(Te-we)*ve)/(W*A-me*ve);Q=Y+W*Ae-re.x,Z=we+me*Ae-re.y;const ce=Q*Q+Z*Z;if(ce<=2)return new fe(Q,Z);X=Math.sqrt(ce/2)}else{let V=!1;W>Number.EPSILON?ve>Number.EPSILON&&(V=!0):W<-Number.EPSILON?ve<-Number.EPSILON&&(V=!0):Math.sign(me)===Math.sign(A)&&(V=!0),V?(Q=-me,Z=W,X=Math.sqrt(S)):(Q=W,Z=me,X=Math.sqrt(S/2))}return new fe(Q/X,Z/X)}const K=[];for(let re=0,se=O.length,ee=se-1,Q=re+1;re<se;re++,ee++,Q++)ee===se&&(ee=0),Q===se&&(Q=0),K[re]=z(O[re],O[ee],O[Q]);const ae=[];let ge,Oe=K.concat();for(let re=0,se=N;re<se;re++){const ee=T[re];ge=[];for(let Q=0,Z=ee.length,X=Z-1,W=Q+1;Q<Z;Q++,X++,W++)X===Z&&(X=0),W===Z&&(W=0),ge[Q]=z(ee[Q],ee[X],ee[W]);ae.push(ge),Oe=Oe.concat(ge)}let qe;if(m===0)qe=Fn.triangulateShape(O,T);else{const re=[],se=[];for(let ee=0;ee<m;ee++){const Q=ee/m,Z=p*Math.cos(Q*Math.PI/2),X=_*Math.sin(Q*Math.PI/2)+x;for(let W=0,me=O.length;W<me;W++){const ve=G(O[W],K[W],X);Ie(ve.x,ve.y,-Z),Q===0&&re.push(ve)}for(let W=0,me=N;W<me;W++){const ve=T[W];ge=ae[W];const A=[];for(let S=0,B=ve.length;S<B;S++){const V=G(ve[S],ge[S],X);Ie(V.x,V.y,-Z),Q===0&&A.push(V)}Q===0&&se.push(A)}}qe=Fn.triangulateShape(re,se)}const Je=qe.length,Ze=_+x;for(let re=0;re<q;re++){const se=d?G(y[re],Oe[re],Ze):y[re];v?(L.copy(C.normals[0]).multiplyScalar(se.x),P.copy(C.binormals[0]).multiplyScalar(se.y),w.copy(E[0]).add(L).add(P),Ie(w.x,w.y,w.z)):Ie(se.x,se.y,0)}for(let re=1;re<=h;re++)for(let se=0;se<q;se++){const ee=d?G(y[se],Oe[se],Ze):y[se];v?(L.copy(C.normals[re]).multiplyScalar(ee.x),P.copy(C.binormals[re]).multiplyScalar(ee.y),w.copy(E[re]).add(L).add(P),Ie(w.x,w.y,w.z)):Ie(ee.x,ee.y,f/h*re)}for(let re=m-1;re>=0;re--){const se=re/m,ee=p*Math.cos(se*Math.PI/2),Q=_*Math.sin(se*Math.PI/2)+x;for(let Z=0,X=O.length;Z<X;Z++){const W=G(O[Z],K[Z],Q);Ie(W.x,W.y,f+ee)}for(let Z=0,X=T.length;Z<X;Z++){const W=T[Z];ge=ae[Z];for(let me=0,ve=W.length;me<ve;me++){const A=G(W[me],ge[me],Q);v?Ie(A.x,A.y+E[h-1].y,E[h-1].x+ee):Ie(A.x,A.y,f+ee)}}}j(),oe();function j(){const re=s.length/3;if(d){let se=0,ee=q*se;for(let Q=0;Q<Je;Q++){const Z=qe[Q];be(Z[2]+ee,Z[1]+ee,Z[0]+ee)}se=h+m*2,ee=q*se;for(let Q=0;Q<Je;Q++){const Z=qe[Q];be(Z[0]+ee,Z[1]+ee,Z[2]+ee)}}else{for(let se=0;se<Je;se++){const ee=qe[se];be(ee[2],ee[1],ee[0])}for(let se=0;se<Je;se++){const ee=qe[se];be(ee[0]+q*h,ee[1]+q*h,ee[2]+q*h)}}n.addGroup(re,s.length/3-re,0)}function oe(){const re=s.length/3;let se=0;Ee(O,se),se+=O.length;for(let ee=0,Q=T.length;ee<Q;ee++){const Z=T[ee];Ee(Z,se),se+=Z.length}n.addGroup(re,s.length/3-re,1)}function Ee(re,se){let ee=re.length;for(;--ee>=0;){const Q=ee;let Z=ee-1;Z<0&&(Z=re.length-1);for(let X=0,W=h+m*2;X<W;X++){const me=q*X,ve=q*(X+1),A=se+Q+me,S=se+Z+me,B=se+Z+ve,V=se+Q+ve;je(A,S,B,V)}}}function Ie(re,se,ee){c.push(re),c.push(se),c.push(ee)}function be(re,se,ee){ut(re),ut(se),ut(ee);const Q=s.length/3,Z=g.generateTopUV(n,s,Q-3,Q-2,Q-1);U(Z[0]),U(Z[1]),U(Z[2])}function je(re,se,ee,Q){ut(re),ut(se),ut(Q),ut(se),ut(ee),ut(Q);const Z=s.length/3,X=g.generateSideWallUV(n,s,Z-6,Z-3,Z-2,Z-1);U(X[0]),U(X[1]),U(X[3]),U(X[1]),U(X[2]),U(X[3])}function ut(re){s.push(c[re*3+0]),s.push(c[re*3+1]),s.push(c[re*3+2])}function U(re){r.push(re.x),r.push(re.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON(),t=this.parameters.shapes,n=this.parameters.options;return $f(t,n,e)}static fromJSON(e,t){const n=[];for(let r=0,o=e.shapes.length;r<o;r++){const a=t[e.shapes[r]];n.push(a)}const s=e.options.extrudePath;return s!==void 0&&(e.options.extrudePath=new ba[s.type]().fromJSON(s)),new di(n,e.options)}}const Yf={generateTopUV:function(i,e,t,n,s){const r=e[t*3],o=e[t*3+1],a=e[n*3],c=e[n*3+1],l=e[s*3],h=e[s*3+1];return[new fe(r,o),new fe(a,c),new fe(l,h)]},generateSideWallUV:function(i,e,t,n,s,r){const o=e[t*3],a=e[t*3+1],c=e[t*3+2],l=e[n*3],h=e[n*3+1],f=e[n*3+2],d=e[s*3],p=e[s*3+1],_=e[s*3+2],x=e[r*3],m=e[r*3+1],u=e[r*3+2];return Math.abs(a-h)<Math.abs(o-l)?[new fe(o,1-c),new fe(l,1-f),new fe(d,1-_),new fe(x,1-u)]:[new fe(a,1-c),new fe(h,1-f),new fe(p,1-_),new fe(m,1-u)]}};function $f(i,e,t){if(t.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){const r=i[n];t.shapes.push(r.uuid)}else t.shapes.push(i.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}class Cs extends zr{constructor(e=1,t=0){const n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new Cs(e.radius,e.detail)}}class Ya extends zr{constructor(e=1,t=0){const n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,s,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new Ya(e.radius,e.detail)}}class nn extends Ct{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};const r=e/2,o=t/2,a=Math.floor(n),c=Math.floor(s),l=a+1,h=c+1,f=e/a,d=t/c,p=[],_=[],x=[],m=[];for(let u=0;u<h;u++){const g=u*d-o;for(let E=0;E<l;E++){const v=E*f-r;_.push(v,-g,0),x.push(0,0,1),m.push(E/a),m.push(1-u/c)}}for(let u=0;u<c;u++)for(let g=0;g<a;g++){const E=g+l*u,v=g+l*(u+1),C=g+1+l*(u+1),P=g+1+l*u;p.push(E,v,P),p.push(v,C,P)}this.setIndex(p),this.setAttribute("position",new pt(_,3)),this.setAttribute("normal",new pt(x,3)),this.setAttribute("uv",new pt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new nn(e.width,e.height,e.widthSegments,e.heightSegments)}}class Ji extends Ct{constructor(e=new As([new fe(0,.5),new fe(-.5,-.5),new fe(.5,-.5)]),t=12){super(),this.type="ShapeGeometry",this.parameters={shapes:e,curveSegments:t};const n=[],s=[],r=[],o=[];let a=0,c=0;if(Array.isArray(e)===!1)l(e);else for(let h=0;h<e.length;h++)l(e[h]),this.addGroup(a,c,h),a+=c,c=0;this.setIndex(n),this.setAttribute("position",new pt(s,3)),this.setAttribute("normal",new pt(r,3)),this.setAttribute("uv",new pt(o,2));function l(h){const f=s.length/3,d=h.extractPoints(t);let p=d.shape;const _=d.holes;Fn.isClockWise(p)===!1&&(p=p.reverse());for(let m=0,u=_.length;m<u;m++){const g=_[m];Fn.isClockWise(g)===!0&&(_[m]=g.reverse())}const x=Fn.triangulateShape(p,_);for(let m=0,u=_.length;m<u;m++){const g=_[m];p=p.concat(g)}for(let m=0,u=p.length;m<u;m++){const g=p[m];s.push(g.x,g.y,0),r.push(0,0,1),o.push(g.x,g.y)}for(let m=0,u=x.length;m<u;m++){const g=x[m],E=g[0]+f,v=g[1]+f,C=g[2]+f;n.push(E,v,C),c+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON(),t=this.parameters.shapes;return Jf(t,e)}static fromJSON(e,t){const n=[];for(let s=0,r=e.shapes.length;s<r;s++){const o=t[e.shapes[s]];n.push(o)}return new Ji(n,e.curveSegments)}}function Jf(i,e){if(e.shapes=[],Array.isArray(i))for(let t=0,n=i.length;t<n;t++){const s=i[t];e.shapes.push(s.uuid)}else e.shapes.push(i.uuid);return e}class qn extends Ct{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));const c=Math.min(o+a,Math.PI);let l=0;const h=[],f=new I,d=new I,p=[],_=[],x=[],m=[];for(let u=0;u<=n;u++){const g=[],E=u/n;let v=0;u===0&&o===0?v=.5/t:u===n&&c===Math.PI&&(v=-.5/t);for(let C=0;C<=t;C++){const P=C/t;f.x=-e*Math.cos(s+P*r)*Math.sin(o+E*a),f.y=e*Math.cos(o+E*a),f.z=e*Math.sin(s+P*r)*Math.sin(o+E*a),_.push(f.x,f.y,f.z),d.copy(f).normalize(),x.push(d.x,d.y,d.z),m.push(P+v,1-E),g.push(l++)}h.push(g)}for(let u=0;u<n;u++)for(let g=0;g<t;g++){const E=h[u][g+1],v=h[u][g],C=h[u+1][g],P=h[u+1][g+1];(u!==0||o>0)&&p.push(E,v,P),(u!==n-1||c<Math.PI)&&p.push(v,C,P)}this.setIndex(p),this.setAttribute("position",new pt(_,3)),this.setAttribute("normal",new pt(x,3)),this.setAttribute("uv",new pt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new qn(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}class xi extends Ct{constructor(e=1,t=.4,n=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:s,arc:r},n=Math.floor(n),s=Math.floor(s);const o=[],a=[],c=[],l=[],h=new I,f=new I,d=new I;for(let p=0;p<=n;p++)for(let _=0;_<=s;_++){const x=_/s*r,m=p/n*Math.PI*2;f.x=(e+t*Math.cos(m))*Math.cos(x),f.y=(e+t*Math.cos(m))*Math.sin(x),f.z=t*Math.sin(m),a.push(f.x,f.y,f.z),h.x=e*Math.cos(x),h.y=e*Math.sin(x),d.subVectors(f,h).normalize(),c.push(d.x,d.y,d.z),l.push(_/s),l.push(p/n)}for(let p=1;p<=n;p++)for(let _=1;_<=s;_++){const x=(s+1)*p+_-1,m=(s+1)*(p-1)+_-1,u=(s+1)*(p-1)+_,g=(s+1)*p+_;o.push(x,m,g),o.push(m,u,g)}this.setIndex(o),this.setAttribute("position",new pt(a,3)),this.setAttribute("normal",new pt(c,3)),this.setAttribute("uv",new pt(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new xi(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}}class Ge extends ei{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ue(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ue(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Wc,this.normalScale=new fe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Wt,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class Qi extends Ge{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new fe(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return nt(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new Ue(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Ue(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Ue(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}}class Zf extends ei{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Su,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class Kf extends ei{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}class $a extends Lt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ue(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}}class jf extends $a{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Lt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ue(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}}const So=new lt,ql=new I,Yl=new I;class mh{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new fe(512,512),this.mapType=An,this.map=null,this.mapPass=null,this.matrix=new lt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Wa,this._frameExtents=new fe(1,1),this._viewportCount=1,this._viewports=[new xt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera,n=this.matrix;ql.setFromMatrixPosition(e.matrixWorld),t.position.copy(ql),Yl.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Yl),t.updateMatrixWorld(),So.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(So,t.coordinateSystem,t.reversedDepth),t.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(So)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const $l=new lt,Ms=new I,Eo=new I;class Qf extends mh{constructor(){super(new Jt(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new fe(4,2),this._viewportCount=6,this._viewports=[new xt(2,1,1,1),new xt(0,1,1,1),new xt(3,1,1,1),new xt(1,1,1,1),new xt(3,0,1,1),new xt(1,0,1,1)],this._cubeDirections=[new I(1,0,0),new I(-1,0,0),new I(0,0,1),new I(0,0,-1),new I(0,1,0),new I(0,-1,0)],this._cubeUps=[new I(0,1,0),new I(0,1,0),new I(0,1,0),new I(0,1,0),new I(0,0,1),new I(0,0,-1)]}updateMatrices(e,t=0){const n=this.camera,s=this.matrix,r=e.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),Ms.setFromMatrixPosition(e.matrixWorld),n.position.copy(Ms),Eo.copy(n.position),Eo.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(Eo),n.updateMatrixWorld(),s.makeTranslation(-Ms.x,-Ms.y,-Ms.z),$l.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix($l,n.coordinateSystem,n.reversedDepth)}}class Jl extends $a{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new Qf}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}}class Ja extends Qc{constructor(e=-1,t=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=n-e,o=n+e,a=s+t,c=s-t;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=h*this.view.offsetY,c=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class ed extends mh{constructor(){super(new Ja(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class td extends $a{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Lt.DEFAULT_UP),this.updateMatrix(),this.target=new Lt,this.shadow=new ed}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}class nd extends Jt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}}function Zl(i,e,t,n){const s=id(n);switch(t){case Hc:return i*e;case Oa:return i*e/s.components*s.byteLength;case Ba:return i*e/s.components*s.byteLength;case Vc:return i*e*2/s.components*s.byteLength;case za:return i*e*2/s.components*s.byteLength;case Gc:return i*e*3/s.components*s.byteLength;case vn:return i*e*4/s.components*s.byteLength;case ka:return i*e*4/s.components*s.byteLength;case Er:case br:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case wr:case Tr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case $o:case Zo:return Math.max(i,16)*Math.max(e,8)/4;case Yo:case Jo:return Math.max(i,8)*Math.max(e,8)/2;case Ko:case jo:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Qo:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case ea:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case ta:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case na:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case ia:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case sa:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case ra:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case oa:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case aa:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case la:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case ca:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case ha:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case ua:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case fa:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case da:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case pa:case ma:case ga:return Math.ceil(i/4)*Math.ceil(e/4)*16;case _a:case xa:return Math.ceil(i/4)*Math.ceil(e/4)*8;case va:case ya:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function id(i){switch(i){case An:case Oc:return{byteLength:1,components:1};case Ds:case Bc:case ks:return{byteLength:2,components:1};case Na:case Fa:return{byteLength:2,components:4};case Mi:case Ua:case wn:return{byteLength:4,components:1};case zc:case kc:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Ia}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Ia);/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function gh(){let i=null,e=!1,t=null,n=null;function s(r,o){t(r,o),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function sd(i){const e=new WeakMap;function t(a,c){const l=a.array,h=a.usage,f=l.byteLength,d=i.createBuffer();i.bindBuffer(c,d),i.bufferData(c,l,h),a.onUploadCallback();let p;if(l instanceof Float32Array)p=i.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)p=i.HALF_FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?p=i.HALF_FLOAT:p=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)p=i.SHORT;else if(l instanceof Uint32Array)p=i.UNSIGNED_INT;else if(l instanceof Int32Array)p=i.INT;else if(l instanceof Int8Array)p=i.BYTE;else if(l instanceof Uint8Array)p=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)p=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:d,type:p,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:f}}function n(a,c,l){const h=c.array,f=c.updateRanges;if(i.bindBuffer(l,a),f.length===0)i.bufferSubData(l,0,h);else{f.sort((p,_)=>p.start-_.start);let d=0;for(let p=1;p<f.length;p++){const _=f[d],x=f[p];x.start<=_.start+_.count+1?_.count=Math.max(_.count,x.start+x.count-_.start):(++d,f[d]=x)}f.length=d+1;for(let p=0,_=f.length;p<_;p++){const x=f[p];i.bufferSubData(l,x.start*h.BYTES_PER_ELEMENT,h,x.start,x.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);const c=e.get(a);c&&(i.deleteBuffer(c.buffer),e.delete(a))}function o(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){const h=e.get(a);(!h||h.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}const l=e.get(a);if(l===void 0)e.set(a,t(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,a,c),l.version=a.version}}return{get:s,remove:r,update:o}}var rd=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,od=`#ifdef USE_ALPHAHASH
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
#endif`,ad=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,ld=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,cd=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,hd=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,ud=`#ifdef USE_AOMAP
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
#endif`,fd=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,dd=`#ifdef USE_BATCHING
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
#endif`,pd=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,md=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,gd=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,_d=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,xd=`#ifdef USE_IRIDESCENCE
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
#endif`,vd=`#ifdef USE_BUMPMAP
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
#endif`,yd=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Md=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Sd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Ed=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,bd=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,wd=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Td=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Ad=`#if defined( USE_COLOR_ALPHA )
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
#endif`,Cd=`#define PI 3.141592653589793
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
} // validated`,Rd=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Pd=`vec3 transformedNormal = objectNormal;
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
#endif`,Ld=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Dd=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Id=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Ud=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Nd="gl_FragColor = linearToOutputTexel( gl_FragColor );",Fd=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Od=`#ifdef USE_ENVMAP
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
#endif`,Bd=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,zd=`#ifdef USE_ENVMAP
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
#endif`,kd=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Hd=`#ifdef USE_ENVMAP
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
#endif`,Gd=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Vd=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Wd=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Xd=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,qd=`#ifdef USE_GRADIENTMAP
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
}`,Yd=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,$d=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Jd=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Zd=`uniform bool receiveShadow;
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
#endif`,Kd=`#ifdef USE_ENVMAP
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
#endif`,jd=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Qd=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,ep=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,tp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,np=`PhysicalMaterial material;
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
#endif`,ip=`struct PhysicalMaterial {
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
}`,sp=`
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
#endif`,rp=`#if defined( RE_IndirectDiffuse )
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
#endif`,op=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,ap=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,lp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,cp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,hp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,up=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,fp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,dp=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,pp=`#if defined( USE_POINTS_UV )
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
#endif`,mp=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,gp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,_p=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,xp=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,vp=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,yp=`#ifdef USE_MORPHTARGETS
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
#endif`,Mp=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Sp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Ep=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,bp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,wp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Tp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Ap=`#ifdef USE_NORMALMAP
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
#endif`,Cp=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Rp=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Pp=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Lp=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Dp=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Ip=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Up=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Np=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Fp=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Op=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Bp=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,zp=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,kp=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Hp=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Gp=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Vp=`float getShadowMask() {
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
}`,Wp=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Xp=`#ifdef USE_SKINNING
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
#endif`,qp=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Yp=`#ifdef USE_SKINNING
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
#endif`,$p=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Jp=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Zp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Kp=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,jp=`#ifdef USE_TRANSMISSION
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
#endif`,Qp=`#ifdef USE_TRANSMISSION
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
#endif`,em=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,tm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,nm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,im=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const sm=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,rm=`uniform sampler2D t2D;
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
}`,om=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,am=`#ifdef ENVMAP_TYPE_CUBE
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
}`,lm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cm=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,hm=`#include <common>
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
}`,um=`#if DEPTH_PACKING == 3200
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
}`,fm=`#define DISTANCE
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
}`,dm=`#define DISTANCE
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
}`,pm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,mm=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,gm=`uniform float scale;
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
}`,_m=`uniform vec3 diffuse;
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
}`,xm=`#include <common>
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
}`,vm=`uniform vec3 diffuse;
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
}`,ym=`#define LAMBERT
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
}`,Mm=`#define LAMBERT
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
}`,Sm=`#define MATCAP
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
}`,Em=`#define MATCAP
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
}`,bm=`#define NORMAL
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
}`,wm=`#define NORMAL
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
}`,Tm=`#define PHONG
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
}`,Am=`#define PHONG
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
}`,Cm=`#define STANDARD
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
}`,Rm=`#define STANDARD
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
}`,Pm=`#define TOON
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
}`,Lm=`#define TOON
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
}`,Dm=`uniform float size;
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
}`,Im=`uniform vec3 diffuse;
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
}`,Um=`#include <common>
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
}`,Nm=`uniform vec3 color;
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
}`,Fm=`uniform float rotation;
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
}`,Om=`uniform vec3 diffuse;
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
}`,Qe={alphahash_fragment:rd,alphahash_pars_fragment:od,alphamap_fragment:ad,alphamap_pars_fragment:ld,alphatest_fragment:cd,alphatest_pars_fragment:hd,aomap_fragment:ud,aomap_pars_fragment:fd,batching_pars_vertex:dd,batching_vertex:pd,begin_vertex:md,beginnormal_vertex:gd,bsdfs:_d,iridescence_fragment:xd,bumpmap_pars_fragment:vd,clipping_planes_fragment:yd,clipping_planes_pars_fragment:Md,clipping_planes_pars_vertex:Sd,clipping_planes_vertex:Ed,color_fragment:bd,color_pars_fragment:wd,color_pars_vertex:Td,color_vertex:Ad,common:Cd,cube_uv_reflection_fragment:Rd,defaultnormal_vertex:Pd,displacementmap_pars_vertex:Ld,displacementmap_vertex:Dd,emissivemap_fragment:Id,emissivemap_pars_fragment:Ud,colorspace_fragment:Nd,colorspace_pars_fragment:Fd,envmap_fragment:Od,envmap_common_pars_fragment:Bd,envmap_pars_fragment:zd,envmap_pars_vertex:kd,envmap_physical_pars_fragment:Kd,envmap_vertex:Hd,fog_vertex:Gd,fog_pars_vertex:Vd,fog_fragment:Wd,fog_pars_fragment:Xd,gradientmap_pars_fragment:qd,lightmap_pars_fragment:Yd,lights_lambert_fragment:$d,lights_lambert_pars_fragment:Jd,lights_pars_begin:Zd,lights_toon_fragment:jd,lights_toon_pars_fragment:Qd,lights_phong_fragment:ep,lights_phong_pars_fragment:tp,lights_physical_fragment:np,lights_physical_pars_fragment:ip,lights_fragment_begin:sp,lights_fragment_maps:rp,lights_fragment_end:op,logdepthbuf_fragment:ap,logdepthbuf_pars_fragment:lp,logdepthbuf_pars_vertex:cp,logdepthbuf_vertex:hp,map_fragment:up,map_pars_fragment:fp,map_particle_fragment:dp,map_particle_pars_fragment:pp,metalnessmap_fragment:mp,metalnessmap_pars_fragment:gp,morphinstance_vertex:_p,morphcolor_vertex:xp,morphnormal_vertex:vp,morphtarget_pars_vertex:yp,morphtarget_vertex:Mp,normal_fragment_begin:Sp,normal_fragment_maps:Ep,normal_pars_fragment:bp,normal_pars_vertex:wp,normal_vertex:Tp,normalmap_pars_fragment:Ap,clearcoat_normal_fragment_begin:Cp,clearcoat_normal_fragment_maps:Rp,clearcoat_pars_fragment:Pp,iridescence_pars_fragment:Lp,opaque_fragment:Dp,packing:Ip,premultiplied_alpha_fragment:Up,project_vertex:Np,dithering_fragment:Fp,dithering_pars_fragment:Op,roughnessmap_fragment:Bp,roughnessmap_pars_fragment:zp,shadowmap_pars_fragment:kp,shadowmap_pars_vertex:Hp,shadowmap_vertex:Gp,shadowmask_pars_fragment:Vp,skinbase_vertex:Wp,skinning_pars_vertex:Xp,skinning_vertex:qp,skinnormal_vertex:Yp,specularmap_fragment:$p,specularmap_pars_fragment:Jp,tonemapping_fragment:Zp,tonemapping_pars_fragment:Kp,transmission_fragment:jp,transmission_pars_fragment:Qp,uv_pars_fragment:em,uv_pars_vertex:tm,uv_vertex:nm,worldpos_vertex:im,background_vert:sm,background_frag:rm,backgroundCube_vert:om,backgroundCube_frag:am,cube_vert:lm,cube_frag:cm,depth_vert:hm,depth_frag:um,distanceRGBA_vert:fm,distanceRGBA_frag:dm,equirect_vert:pm,equirect_frag:mm,linedashed_vert:gm,linedashed_frag:_m,meshbasic_vert:xm,meshbasic_frag:vm,meshlambert_vert:ym,meshlambert_frag:Mm,meshmatcap_vert:Sm,meshmatcap_frag:Em,meshnormal_vert:bm,meshnormal_frag:wm,meshphong_vert:Tm,meshphong_frag:Am,meshphysical_vert:Cm,meshphysical_frag:Rm,meshtoon_vert:Pm,meshtoon_frag:Lm,points_vert:Dm,points_frag:Im,shadow_vert:Um,shadow_frag:Nm,sprite_vert:Fm,sprite_frag:Om},ye={common:{diffuse:{value:new Ue(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ke},alphaMap:{value:null},alphaMapTransform:{value:new Ke},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ke}},envmap:{envMap:{value:null},envMapRotation:{value:new Ke},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ke}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ke}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ke},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ke},normalScale:{value:new fe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ke},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ke}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ke}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ke}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ue(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ue(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ke},alphaTest:{value:0},uvTransform:{value:new Ke}},sprite:{diffuse:{value:new Ue(16777215)},opacity:{value:1},center:{value:new fe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ke},alphaMap:{value:null},alphaMapTransform:{value:new Ke},alphaTest:{value:0}}},Mn={basic:{uniforms:Gt([ye.common,ye.specularmap,ye.envmap,ye.aomap,ye.lightmap,ye.fog]),vertexShader:Qe.meshbasic_vert,fragmentShader:Qe.meshbasic_frag},lambert:{uniforms:Gt([ye.common,ye.specularmap,ye.envmap,ye.aomap,ye.lightmap,ye.emissivemap,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.fog,ye.lights,{emissive:{value:new Ue(0)}}]),vertexShader:Qe.meshlambert_vert,fragmentShader:Qe.meshlambert_frag},phong:{uniforms:Gt([ye.common,ye.specularmap,ye.envmap,ye.aomap,ye.lightmap,ye.emissivemap,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.fog,ye.lights,{emissive:{value:new Ue(0)},specular:{value:new Ue(1118481)},shininess:{value:30}}]),vertexShader:Qe.meshphong_vert,fragmentShader:Qe.meshphong_frag},standard:{uniforms:Gt([ye.common,ye.envmap,ye.aomap,ye.lightmap,ye.emissivemap,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.roughnessmap,ye.metalnessmap,ye.fog,ye.lights,{emissive:{value:new Ue(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Qe.meshphysical_vert,fragmentShader:Qe.meshphysical_frag},toon:{uniforms:Gt([ye.common,ye.aomap,ye.lightmap,ye.emissivemap,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.gradientmap,ye.fog,ye.lights,{emissive:{value:new Ue(0)}}]),vertexShader:Qe.meshtoon_vert,fragmentShader:Qe.meshtoon_frag},matcap:{uniforms:Gt([ye.common,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.fog,{matcap:{value:null}}]),vertexShader:Qe.meshmatcap_vert,fragmentShader:Qe.meshmatcap_frag},points:{uniforms:Gt([ye.points,ye.fog]),vertexShader:Qe.points_vert,fragmentShader:Qe.points_frag},dashed:{uniforms:Gt([ye.common,ye.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Qe.linedashed_vert,fragmentShader:Qe.linedashed_frag},depth:{uniforms:Gt([ye.common,ye.displacementmap]),vertexShader:Qe.depth_vert,fragmentShader:Qe.depth_frag},normal:{uniforms:Gt([ye.common,ye.bumpmap,ye.normalmap,ye.displacementmap,{opacity:{value:1}}]),vertexShader:Qe.meshnormal_vert,fragmentShader:Qe.meshnormal_frag},sprite:{uniforms:Gt([ye.sprite,ye.fog]),vertexShader:Qe.sprite_vert,fragmentShader:Qe.sprite_frag},background:{uniforms:{uvTransform:{value:new Ke},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Qe.background_vert,fragmentShader:Qe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ke}},vertexShader:Qe.backgroundCube_vert,fragmentShader:Qe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Qe.cube_vert,fragmentShader:Qe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Qe.equirect_vert,fragmentShader:Qe.equirect_frag},distanceRGBA:{uniforms:Gt([ye.common,ye.displacementmap,{referencePosition:{value:new I},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Qe.distanceRGBA_vert,fragmentShader:Qe.distanceRGBA_frag},shadow:{uniforms:Gt([ye.lights,ye.fog,{color:{value:new Ue(0)},opacity:{value:1}}]),vertexShader:Qe.shadow_vert,fragmentShader:Qe.shadow_frag}};Mn.physical={uniforms:Gt([Mn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ke},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ke},clearcoatNormalScale:{value:new fe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ke},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ke},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ke},sheen:{value:0},sheenColor:{value:new Ue(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ke},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ke},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ke},transmissionSamplerSize:{value:new fe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ke},attenuationDistance:{value:0},attenuationColor:{value:new Ue(0)},specularColor:{value:new Ue(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ke},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ke},anisotropyVector:{value:new fe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ke}}]),vertexShader:Qe.meshphysical_vert,fragmentShader:Qe.meshphysical_frag};const vr={r:0,b:0,g:0},li=new Wt,Bm=new lt;function zm(i,e,t,n,s,r,o){const a=new Ue(0);let c=r===!0?0:1,l,h,f=null,d=0,p=null;function _(E){let v=E.isScene===!0?E.background:null;return v&&v.isTexture&&(v=(E.backgroundBlurriness>0?t:e).get(v)),v}function x(E){let v=!1;const C=_(E);C===null?u(a,c):C&&C.isColor&&(u(C,1),v=!0);const P=i.xr.getEnvironmentBlendMode();P==="additive"?n.buffers.color.setClear(0,0,0,1,o):P==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||v)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function m(E,v){const C=_(v);C&&(C.isCubeTexture||C.mapping===Br)?(h===void 0&&(h=new De(new ti(1,1,1),new Qn({name:"BackgroundCubeMaterial",uniforms:rs(Mn.backgroundCube.uniforms),vertexShader:Mn.backgroundCube.vertexShader,fragmentShader:Mn.backgroundCube.fragmentShader,side:qt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(P,L,w){this.matrixWorld.copyPosition(w.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),li.copy(v.backgroundRotation),li.x*=-1,li.y*=-1,li.z*=-1,C.isCubeTexture&&C.isRenderTargetTexture===!1&&(li.y*=-1,li.z*=-1),h.material.uniforms.envMap.value=C,h.material.uniforms.flipEnvMap.value=C.isCubeTexture&&C.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=v.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Bm.makeRotationFromEuler(li)),h.material.toneMapped=ht.getTransfer(C.colorSpace)!==gt,(f!==C||d!==C.version||p!==i.toneMapping)&&(h.material.needsUpdate=!0,f=C,d=C.version,p=i.toneMapping),h.layers.enableAll(),E.unshift(h,h.geometry,h.material,0,0,null)):C&&C.isTexture&&(l===void 0&&(l=new De(new nn(2,2),new Qn({name:"BackgroundMaterial",uniforms:rs(Mn.background.uniforms),vertexShader:Mn.background.vertexShader,fragmentShader:Mn.background.fragmentShader,side:jn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=C,l.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,l.material.toneMapped=ht.getTransfer(C.colorSpace)!==gt,C.matrixAutoUpdate===!0&&C.updateMatrix(),l.material.uniforms.uvTransform.value.copy(C.matrix),(f!==C||d!==C.version||p!==i.toneMapping)&&(l.material.needsUpdate=!0,f=C,d=C.version,p=i.toneMapping),l.layers.enableAll(),E.unshift(l,l.geometry,l.material,0,0,null))}function u(E,v){E.getRGB(vr,jc(i)),n.buffers.color.setClear(vr.r,vr.g,vr.b,v,o)}function g(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(E,v=1){a.set(E),c=v,u(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(E){c=E,u(a,c)},render:x,addToRenderList:m,dispose:g}}function km(i,e){const t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null);let r=s,o=!1;function a(y,T,R,D,N){let O=!1;const G=f(D,R,T);r!==G&&(r=G,l(r.object)),O=p(y,D,R,N),O&&_(y,D,R,N),N!==null&&e.update(N,i.ELEMENT_ARRAY_BUFFER),(O||o)&&(o=!1,v(y,T,R,D),N!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(N).buffer))}function c(){return i.createVertexArray()}function l(y){return i.bindVertexArray(y)}function h(y){return i.deleteVertexArray(y)}function f(y,T,R){const D=R.wireframe===!0;let N=n[y.id];N===void 0&&(N={},n[y.id]=N);let O=N[T.id];O===void 0&&(O={},N[T.id]=O);let G=O[D];return G===void 0&&(G=d(c()),O[D]=G),G}function d(y){const T=[],R=[],D=[];for(let N=0;N<t;N++)T[N]=0,R[N]=0,D[N]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:T,enabledAttributes:R,attributeDivisors:D,object:y,attributes:{},index:null}}function p(y,T,R,D){const N=r.attributes,O=T.attributes;let G=0;const q=R.getAttributes();for(const z in q)if(q[z].location>=0){const ae=N[z];let ge=O[z];if(ge===void 0&&(z==="instanceMatrix"&&y.instanceMatrix&&(ge=y.instanceMatrix),z==="instanceColor"&&y.instanceColor&&(ge=y.instanceColor)),ae===void 0||ae.attribute!==ge||ge&&ae.data!==ge.data)return!0;G++}return r.attributesNum!==G||r.index!==D}function _(y,T,R,D){const N={},O=T.attributes;let G=0;const q=R.getAttributes();for(const z in q)if(q[z].location>=0){let ae=O[z];ae===void 0&&(z==="instanceMatrix"&&y.instanceMatrix&&(ae=y.instanceMatrix),z==="instanceColor"&&y.instanceColor&&(ae=y.instanceColor));const ge={};ge.attribute=ae,ae&&ae.data&&(ge.data=ae.data),N[z]=ge,G++}r.attributes=N,r.attributesNum=G,r.index=D}function x(){const y=r.newAttributes;for(let T=0,R=y.length;T<R;T++)y[T]=0}function m(y){u(y,0)}function u(y,T){const R=r.newAttributes,D=r.enabledAttributes,N=r.attributeDivisors;R[y]=1,D[y]===0&&(i.enableVertexAttribArray(y),D[y]=1),N[y]!==T&&(i.vertexAttribDivisor(y,T),N[y]=T)}function g(){const y=r.newAttributes,T=r.enabledAttributes;for(let R=0,D=T.length;R<D;R++)T[R]!==y[R]&&(i.disableVertexAttribArray(R),T[R]=0)}function E(y,T,R,D,N,O,G){G===!0?i.vertexAttribIPointer(y,T,R,N,O):i.vertexAttribPointer(y,T,R,D,N,O)}function v(y,T,R,D){x();const N=D.attributes,O=R.getAttributes(),G=T.defaultAttributeValues;for(const q in O){const z=O[q];if(z.location>=0){let K=N[q];if(K===void 0&&(q==="instanceMatrix"&&y.instanceMatrix&&(K=y.instanceMatrix),q==="instanceColor"&&y.instanceColor&&(K=y.instanceColor)),K!==void 0){const ae=K.normalized,ge=K.itemSize,Oe=e.get(K);if(Oe===void 0)continue;const qe=Oe.buffer,Je=Oe.type,Ze=Oe.bytesPerElement,j=Je===i.INT||Je===i.UNSIGNED_INT||K.gpuType===Ua;if(K.isInterleavedBufferAttribute){const oe=K.data,Ee=oe.stride,Ie=K.offset;if(oe.isInstancedInterleavedBuffer){for(let be=0;be<z.locationSize;be++)u(z.location+be,oe.meshPerAttribute);y.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=oe.meshPerAttribute*oe.count)}else for(let be=0;be<z.locationSize;be++)m(z.location+be);i.bindBuffer(i.ARRAY_BUFFER,qe);for(let be=0;be<z.locationSize;be++)E(z.location+be,ge/z.locationSize,Je,ae,Ee*Ze,(Ie+ge/z.locationSize*be)*Ze,j)}else{if(K.isInstancedBufferAttribute){for(let oe=0;oe<z.locationSize;oe++)u(z.location+oe,K.meshPerAttribute);y.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=K.meshPerAttribute*K.count)}else for(let oe=0;oe<z.locationSize;oe++)m(z.location+oe);i.bindBuffer(i.ARRAY_BUFFER,qe);for(let oe=0;oe<z.locationSize;oe++)E(z.location+oe,ge/z.locationSize,Je,ae,ge*Ze,ge/z.locationSize*oe*Ze,j)}}else if(G!==void 0){const ae=G[q];if(ae!==void 0)switch(ae.length){case 2:i.vertexAttrib2fv(z.location,ae);break;case 3:i.vertexAttrib3fv(z.location,ae);break;case 4:i.vertexAttrib4fv(z.location,ae);break;default:i.vertexAttrib1fv(z.location,ae)}}}}g()}function C(){w();for(const y in n){const T=n[y];for(const R in T){const D=T[R];for(const N in D)h(D[N].object),delete D[N];delete T[R]}delete n[y]}}function P(y){if(n[y.id]===void 0)return;const T=n[y.id];for(const R in T){const D=T[R];for(const N in D)h(D[N].object),delete D[N];delete T[R]}delete n[y.id]}function L(y){for(const T in n){const R=n[T];if(R[y.id]===void 0)continue;const D=R[y.id];for(const N in D)h(D[N].object),delete D[N];delete R[y.id]}}function w(){M(),o=!0,r!==s&&(r=s,l(r.object))}function M(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:w,resetDefaultState:M,dispose:C,releaseStatesOfGeometry:P,releaseStatesOfProgram:L,initAttributes:x,enableAttribute:m,disableUnusedAttributes:g}}function Hm(i,e,t){let n;function s(l){n=l}function r(l,h){i.drawArrays(n,l,h),t.update(h,n,1)}function o(l,h,f){f!==0&&(i.drawArraysInstanced(n,l,h,f),t.update(h,n,f))}function a(l,h,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,h,0,f);let p=0;for(let _=0;_<f;_++)p+=h[_];t.update(p,n,1)}function c(l,h,f,d){if(f===0)return;const p=e.get("WEBGL_multi_draw");if(p===null)for(let _=0;_<l.length;_++)o(l[_],h[_],d[_]);else{p.multiDrawArraysInstancedWEBGL(n,l,0,h,0,d,0,f);let _=0;for(let x=0;x<f;x++)_+=h[x]*d[x];t.update(_,n,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=c}function Gm(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){const L=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(L.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(L){return!(L!==vn&&n.convert(L)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(L){const w=L===ks&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(L!==An&&n.convert(L)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&L!==wn&&!w)}function c(L){if(L==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";L="mediump"}return L==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp";const h=c(l);h!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);const f=t.logarithmicDepthBuffer===!0,d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),p=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),u=i.getParameter(i.MAX_VERTEX_ATTRIBS),g=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),E=i.getParameter(i.MAX_VARYING_VECTORS),v=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),C=_>0,P=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:_,maxTextureSize:x,maxCubemapSize:m,maxAttributes:u,maxVertexUniforms:g,maxVaryings:E,maxFragmentUniforms:v,vertexTextures:C,maxSamples:P}}function Vm(i){const e=this;let t=null,n=0,s=!1,r=!1;const o=new hi,a=new Ke,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(f,d){const p=f.length!==0||d||n!==0||s;return s=d,n=f.length,p},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,d){t=h(f,d,0)},this.setState=function(f,d,p){const _=f.clippingPlanes,x=f.clipIntersection,m=f.clipShadows,u=i.get(f);if(!s||_===null||_.length===0||r&&!m)r?h(null):l();else{const g=r?0:n,E=g*4;let v=u.clippingState||null;c.value=v,v=h(_,d,E,p);for(let C=0;C!==E;++C)v[C]=t[C];u.clippingState=v,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=g}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(f,d,p,_){const x=f!==null?f.length:0;let m=null;if(x!==0){if(m=c.value,_!==!0||m===null){const u=p+x*4,g=d.matrixWorldInverse;a.getNormalMatrix(g),(m===null||m.length<u)&&(m=new Float32Array(u));for(let E=0,v=p;E!==x;++E,v+=4)o.copy(f[E]).applyMatrix4(g,a),o.normal.toArray(m,v),m[v+3]=o.constant}c.value=m,c.needsUpdate=!0}return e.numPlanes=x,e.numIntersection=0,m}}function Wm(i){let e=new WeakMap;function t(o,a){return a===Cr?o.mapping=ns:a===Xo&&(o.mapping=is),o}function n(o){if(o&&o.isTexture){const a=o.mapping;if(a===Cr||a===Xo)if(e.has(o)){const c=e.get(o).texture;return t(c,o.mapping)}else{const c=o.image;if(c&&c.height>0){const l=new sf(c.height);return l.fromEquirectangularTexture(i,o),e.set(o,l),o.addEventListener("dispose",s),t(l.texture,o.mapping)}else return null}}return o}function s(o){const a=o.target;a.removeEventListener("dispose",s);const c=e.get(a);c!==void 0&&(e.delete(a),c.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}const Zi=4,Kl=[.125,.215,.35,.446,.526,.582],pi=20,bo=new Ja,jl=new Ue;let wo=null,To=0,Ao=0,Co=!1;const ui=(1+Math.sqrt(5))/2,Xi=1/ui,Ql=[new I(-ui,Xi,0),new I(ui,Xi,0),new I(-Xi,0,ui),new I(Xi,0,ui),new I(0,ui,-Xi),new I(0,ui,Xi),new I(-1,1,-1),new I(1,1,-1),new I(-1,1,1),new I(1,1,1)],Xm=new I;class ec{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100,r={}){const{size:o=256,position:a=Xm}=r;wo=this._renderer.getRenderTarget(),To=this._renderer.getActiveCubeFace(),Ao=this._renderer.getActiveMipmapLevel(),Co=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);const c=this._allocateTargets();return c.depthBuffer=!0,this._sceneToCubeUV(e,n,s,c,a),t>0&&this._blur(c,0,0,t),this._applyPMREM(c),this._cleanup(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=ic(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=nc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(wo,To,Ao),this._renderer.xr.enabled=Co,e.scissorTest=!1,yr(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===ns||e.mapping===is?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),wo=this._renderer.getRenderTarget(),To=this._renderer.getActiveCubeFace(),Ao=this._renderer.getActiveMipmapLevel(),Co=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:bn,minFilter:bn,generateMipmaps:!1,type:ks,format:vn,colorSpace:ss,depthBuffer:!1},s=tc(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=tc(e,t,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=qm(r)),this._blurMaterial=Ym(r,e,t)}return s}_compileMaterial(e){const t=new De(this._lodPlanes[0],e);this._renderer.compile(t,bo)}_sceneToCubeUV(e,t,n,s,r){const c=new Jt(90,1,t,n),l=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],f=this._renderer,d=f.autoClear,p=f.toneMapping;f.getClearColor(jl),f.toneMapping=Kn,f.autoClear=!1,f.state.buffers.depth.getReversed()&&(f.setRenderTarget(s),f.clearDepth(),f.setRenderTarget(null));const x=new ot({name:"PMREM.Background",side:qt,depthWrite:!1,depthTest:!1}),m=new De(new ti,x);let u=!1;const g=e.background;g?g.isColor&&(x.color.copy(g),e.background=null,u=!0):(x.color.copy(jl),u=!0);for(let E=0;E<6;E++){const v=E%3;v===0?(c.up.set(0,l[E],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x+h[E],r.y,r.z)):v===1?(c.up.set(0,0,l[E]),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y+h[E],r.z)):(c.up.set(0,l[E],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y,r.z+h[E]));const C=this._cubeSize;yr(s,v*C,E>2?C:0,C,C),f.setRenderTarget(s),u&&f.render(m,c),f.render(e,c)}m.geometry.dispose(),m.material.dispose(),f.toneMapping=p,f.autoClear=d,e.background=g}_textureToCubeUV(e,t){const n=this._renderer,s=e.mapping===ns||e.mapping===is;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=ic()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=nc());const r=s?this._cubemapMaterial:this._equirectMaterial,o=new De(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=e;const c=this._cubeSize;yr(t,0,0,3*c,2*c),n.setRenderTarget(t),n.render(o,bo)}_applyPMREM(e){const t=this._renderer,n=t.autoClear;t.autoClear=!1;const s=this._lodPlanes.length;for(let r=1;r<s;r++){const o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=Ql[(s-r-1)%Ql.length];this._blur(e,r-1,r,o,a)}t.autoClear=n}_blur(e,t,n,s,r){const o=this._pingPongRenderTarget;this._halfBlur(e,o,t,n,s,"latitudinal",r),this._halfBlur(o,e,n,n,s,"longitudinal",r)}_halfBlur(e,t,n,s,r,o,a){const c=this._renderer,l=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,f=new De(this._lodPlanes[s],l),d=l.uniforms,p=this._sizeLods[n]-1,_=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*pi-1),x=r/_,m=isFinite(r)?1+Math.floor(h*x):pi;m>pi&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${pi}`);const u=[];let g=0;for(let L=0;L<pi;++L){const w=L/x,M=Math.exp(-w*w/2);u.push(M),L===0?g+=M:L<m&&(g+=2*M)}for(let L=0;L<u.length;L++)u[L]=u[L]/g;d.envMap.value=e.texture,d.samples.value=m,d.weights.value=u,d.latitudinal.value=o==="latitudinal",a&&(d.poleAxis.value=a);const{_lodMax:E}=this;d.dTheta.value=_,d.mipInt.value=E-n;const v=this._sizeLods[s],C=3*v*(s>E-Zi?s-E+Zi:0),P=4*(this._cubeSize-v);yr(t,C,P,3*v,2*v),c.setRenderTarget(t),c.render(f,bo)}}function qm(i){const e=[],t=[],n=[];let s=i;const r=i-Zi+1+Kl.length;for(let o=0;o<r;o++){const a=Math.pow(2,s);t.push(a);let c=1/a;o>i-Zi?c=Kl[o-i+Zi-1]:o===0&&(c=0),n.push(c);const l=1/(a-2),h=-l,f=1+l,d=[h,h,f,h,f,f,h,h,f,f,h,f],p=6,_=6,x=3,m=2,u=1,g=new Float32Array(x*_*p),E=new Float32Array(m*_*p),v=new Float32Array(u*_*p);for(let P=0;P<p;P++){const L=P%3*2/3-1,w=P>2?0:-1,M=[L,w,0,L+2/3,w,0,L+2/3,w+1,0,L,w,0,L+2/3,w+1,0,L,w+1,0];g.set(M,x*_*P),E.set(d,m*_*P);const y=[P,P,P,P,P,P];v.set(y,u*_*P)}const C=new Ct;C.setAttribute("position",new Yt(g,x)),C.setAttribute("uv",new Yt(E,m)),C.setAttribute("faceIndex",new Yt(v,u)),e.push(C),s>Zi&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function tc(i,e,t){const n=new Si(i,e,t);return n.texture.mapping=Br,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function yr(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function Ym(i,e,t){const n=new Float32Array(pi),s=new I(0,1,0);return new Qn({name:"SphericalGaussianBlur",defines:{n:pi,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Za(),fragmentShader:`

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
		`,blending:Jn,depthTest:!1,depthWrite:!1})}function nc(){return new Qn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Za(),fragmentShader:`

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
		`,blending:Jn,depthTest:!1,depthWrite:!1})}function ic(){return new Qn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Za(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Jn,depthTest:!1,depthWrite:!1})}function Za(){return`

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
	`}function $m(i){let e=new WeakMap,t=null;function n(a){if(a&&a.isTexture){const c=a.mapping,l=c===Cr||c===Xo,h=c===ns||c===is;if(l||h){let f=e.get(a);const d=f!==void 0?f.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==d)return t===null&&(t=new ec(i)),f=l?t.fromEquirectangular(a,f):t.fromCubemap(a,f),f.texture.pmremVersion=a.pmremVersion,e.set(a,f),f.texture;if(f!==void 0)return f.texture;{const p=a.image;return l&&p&&p.height>0||h&&p&&s(p)?(t===null&&(t=new ec(i)),f=l?t.fromEquirectangular(a):t.fromCubemap(a),f.texture.pmremVersion=a.pmremVersion,e.set(a,f),a.addEventListener("dispose",r),f.texture):null}}}return a}function s(a){let c=0;const l=6;for(let h=0;h<l;h++)a[h]!==void 0&&c++;return c===l}function r(a){const c=a.target;c.removeEventListener("dispose",r);const l=e.get(c);l!==void 0&&(e.delete(c),l.dispose())}function o(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:o}}function Jm(i){const e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){const s=t(n);return s===null&&Fs("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function Zm(i,e,t,n){const s={},r=new WeakMap;function o(f){const d=f.target;d.index!==null&&e.remove(d.index);for(const _ in d.attributes)e.remove(d.attributes[_]);d.removeEventListener("dispose",o),delete s[d.id];const p=r.get(d);p&&(e.remove(p),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,t.memory.geometries--}function a(f,d){return s[d.id]===!0||(d.addEventListener("dispose",o),s[d.id]=!0,t.memory.geometries++),d}function c(f){const d=f.attributes;for(const p in d)e.update(d[p],i.ARRAY_BUFFER)}function l(f){const d=[],p=f.index,_=f.attributes.position;let x=0;if(p!==null){const g=p.array;x=p.version;for(let E=0,v=g.length;E<v;E+=3){const C=g[E+0],P=g[E+1],L=g[E+2];d.push(C,P,P,L,L,C)}}else if(_!==void 0){const g=_.array;x=_.version;for(let E=0,v=g.length/3-1;E<v;E+=3){const C=E+0,P=E+1,L=E+2;d.push(C,P,P,L,L,C)}}else return;const m=new(qc(d)?Kc:Zc)(d,1);m.version=x;const u=r.get(f);u&&e.remove(u),r.set(f,m)}function h(f){const d=r.get(f);if(d){const p=f.index;p!==null&&d.version<p.version&&l(f)}else l(f);return r.get(f)}return{get:a,update:c,getWireframeAttribute:h}}function Km(i,e,t){let n;function s(d){n=d}let r,o;function a(d){r=d.type,o=d.bytesPerElement}function c(d,p){i.drawElements(n,p,r,d*o),t.update(p,n,1)}function l(d,p,_){_!==0&&(i.drawElementsInstanced(n,p,r,d*o,_),t.update(p,n,_))}function h(d,p,_){if(_===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,p,0,r,d,0,_);let m=0;for(let u=0;u<_;u++)m+=p[u];t.update(m,n,1)}function f(d,p,_,x){if(_===0)return;const m=e.get("WEBGL_multi_draw");if(m===null)for(let u=0;u<d.length;u++)l(d[u]/o,p[u],x[u]);else{m.multiDrawElementsInstancedWEBGL(n,p,0,r,d,0,x,0,_);let u=0;for(let g=0;g<_;g++)u+=p[g]*x[g];t.update(u,n,1)}}this.setMode=s,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=h,this.renderMultiDrawInstances=f}function jm(i){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(t.calls++,o){case i.TRIANGLES:t.triangles+=a*(r/3);break;case i.LINES:t.lines+=a*(r/2);break;case i.LINE_STRIP:t.lines+=a*(r-1);break;case i.LINE_LOOP:t.lines+=a*r;break;case i.POINTS:t.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function Qm(i,e,t){const n=new WeakMap,s=new xt;function r(o,a,c){const l=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,f=h!==void 0?h.length:0;let d=n.get(a);if(d===void 0||d.count!==f){let y=function(){w.dispose(),n.delete(a),a.removeEventListener("dispose",y)};var p=y;d!==void 0&&d.texture.dispose();const _=a.morphAttributes.position!==void 0,x=a.morphAttributes.normal!==void 0,m=a.morphAttributes.color!==void 0,u=a.morphAttributes.position||[],g=a.morphAttributes.normal||[],E=a.morphAttributes.color||[];let v=0;_===!0&&(v=1),x===!0&&(v=2),m===!0&&(v=3);let C=a.attributes.position.count*v,P=1;C>e.maxTextureSize&&(P=Math.ceil(C/e.maxTextureSize),C=e.maxTextureSize);const L=new Float32Array(C*P*4*f),w=new Yc(L,C,P,f);w.type=wn,w.needsUpdate=!0;const M=v*4;for(let T=0;T<f;T++){const R=u[T],D=g[T],N=E[T],O=C*P*4*T;for(let G=0;G<R.count;G++){const q=G*M;_===!0&&(s.fromBufferAttribute(R,G),L[O+q+0]=s.x,L[O+q+1]=s.y,L[O+q+2]=s.z,L[O+q+3]=0),x===!0&&(s.fromBufferAttribute(D,G),L[O+q+4]=s.x,L[O+q+5]=s.y,L[O+q+6]=s.z,L[O+q+7]=0),m===!0&&(s.fromBufferAttribute(N,G),L[O+q+8]=s.x,L[O+q+9]=s.y,L[O+q+10]=s.z,L[O+q+11]=N.itemSize===4?s.w:1)}}d={count:f,texture:w,size:new fe(C,P)},n.set(a,d),a.addEventListener("dispose",y)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",o.morphTexture,t);else{let _=0;for(let m=0;m<l.length;m++)_+=l[m];const x=a.morphTargetsRelative?1:1-_;c.getUniforms().setValue(i,"morphTargetBaseInfluence",x),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",d.texture,t),c.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function e0(i,e,t,n){let s=new WeakMap;function r(c){const l=n.render.frame,h=c.geometry,f=e.get(c,h);if(s.get(f)!==l&&(e.update(f),s.set(f,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),s.get(c)!==l&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){const d=c.skeleton;s.get(d)!==l&&(d.update(),s.set(d,l))}return f}function o(){s=new WeakMap}function a(c){const l=c.target;l.removeEventListener("dispose",a),t.remove(l.instanceMatrix),l.instanceColor!==null&&t.remove(l.instanceColor)}return{update:r,dispose:o}}const _h=new zt,sc=new rh(1,1),xh=new Yc,vh=new ku,yh=new eh,rc=[],oc=[],ac=new Float32Array(16),lc=new Float32Array(9),cc=new Float32Array(4);function cs(i,e,t){const n=i[0];if(n<=0||n>0)return i;const s=e*t;let r=rc[s];if(r===void 0&&(r=new Float32Array(s),rc[s]=r),e!==0){n.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,i[o].toArray(r,a)}return r}function Dt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function It(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function kr(i,e){let t=oc[e];t===void 0&&(t=new Int32Array(e),oc[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function t0(i,e){const t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function n0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Dt(t,e))return;i.uniform2fv(this.addr,e),It(t,e)}}function i0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Dt(t,e))return;i.uniform3fv(this.addr,e),It(t,e)}}function s0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Dt(t,e))return;i.uniform4fv(this.addr,e),It(t,e)}}function r0(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Dt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),It(t,e)}else{if(Dt(t,n))return;cc.set(n),i.uniformMatrix2fv(this.addr,!1,cc),It(t,n)}}function o0(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Dt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),It(t,e)}else{if(Dt(t,n))return;lc.set(n),i.uniformMatrix3fv(this.addr,!1,lc),It(t,n)}}function a0(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Dt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),It(t,e)}else{if(Dt(t,n))return;ac.set(n),i.uniformMatrix4fv(this.addr,!1,ac),It(t,n)}}function l0(i,e){const t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function c0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Dt(t,e))return;i.uniform2iv(this.addr,e),It(t,e)}}function h0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Dt(t,e))return;i.uniform3iv(this.addr,e),It(t,e)}}function u0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Dt(t,e))return;i.uniform4iv(this.addr,e),It(t,e)}}function f0(i,e){const t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function d0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Dt(t,e))return;i.uniform2uiv(this.addr,e),It(t,e)}}function p0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Dt(t,e))return;i.uniform3uiv(this.addr,e),It(t,e)}}function m0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Dt(t,e))return;i.uniform4uiv(this.addr,e),It(t,e)}}function g0(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(sc.compareFunction=Xc,r=sc):r=_h,t.setTexture2D(e||r,s)}function _0(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||vh,s)}function x0(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||yh,s)}function v0(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||xh,s)}function y0(i){switch(i){case 5126:return t0;case 35664:return n0;case 35665:return i0;case 35666:return s0;case 35674:return r0;case 35675:return o0;case 35676:return a0;case 5124:case 35670:return l0;case 35667:case 35671:return c0;case 35668:case 35672:return h0;case 35669:case 35673:return u0;case 5125:return f0;case 36294:return d0;case 36295:return p0;case 36296:return m0;case 35678:case 36198:case 36298:case 36306:case 35682:return g0;case 35679:case 36299:case 36307:return _0;case 35680:case 36300:case 36308:case 36293:return x0;case 36289:case 36303:case 36311:case 36292:return v0}}function M0(i,e){i.uniform1fv(this.addr,e)}function S0(i,e){const t=cs(e,this.size,2);i.uniform2fv(this.addr,t)}function E0(i,e){const t=cs(e,this.size,3);i.uniform3fv(this.addr,t)}function b0(i,e){const t=cs(e,this.size,4);i.uniform4fv(this.addr,t)}function w0(i,e){const t=cs(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function T0(i,e){const t=cs(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function A0(i,e){const t=cs(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function C0(i,e){i.uniform1iv(this.addr,e)}function R0(i,e){i.uniform2iv(this.addr,e)}function P0(i,e){i.uniform3iv(this.addr,e)}function L0(i,e){i.uniform4iv(this.addr,e)}function D0(i,e){i.uniform1uiv(this.addr,e)}function I0(i,e){i.uniform2uiv(this.addr,e)}function U0(i,e){i.uniform3uiv(this.addr,e)}function N0(i,e){i.uniform4uiv(this.addr,e)}function F0(i,e,t){const n=this.cache,s=e.length,r=kr(t,s);Dt(n,r)||(i.uniform1iv(this.addr,r),It(n,r));for(let o=0;o!==s;++o)t.setTexture2D(e[o]||_h,r[o])}function O0(i,e,t){const n=this.cache,s=e.length,r=kr(t,s);Dt(n,r)||(i.uniform1iv(this.addr,r),It(n,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||vh,r[o])}function B0(i,e,t){const n=this.cache,s=e.length,r=kr(t,s);Dt(n,r)||(i.uniform1iv(this.addr,r),It(n,r));for(let o=0;o!==s;++o)t.setTextureCube(e[o]||yh,r[o])}function z0(i,e,t){const n=this.cache,s=e.length,r=kr(t,s);Dt(n,r)||(i.uniform1iv(this.addr,r),It(n,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||xh,r[o])}function k0(i){switch(i){case 5126:return M0;case 35664:return S0;case 35665:return E0;case 35666:return b0;case 35674:return w0;case 35675:return T0;case 35676:return A0;case 5124:case 35670:return C0;case 35667:case 35671:return R0;case 35668:case 35672:return P0;case 35669:case 35673:return L0;case 5125:return D0;case 36294:return I0;case 36295:return U0;case 36296:return N0;case 35678:case 36198:case 36298:case 36306:case 35682:return F0;case 35679:case 36299:case 36307:return O0;case 35680:case 36300:case 36308:case 36293:return B0;case 36289:case 36303:case 36311:case 36292:return z0}}class H0{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=y0(t.type)}}class G0{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=k0(t.type)}}class V0{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const s=this.seq;for(let r=0,o=s.length;r!==o;++r){const a=s[r];a.setValue(e,t[a.id],n)}}}const Ro=/(\w+)(\])?(\[|\.)?/g;function hc(i,e){i.seq.push(e),i.map[e.id]=e}function W0(i,e,t){const n=i.name,s=n.length;for(Ro.lastIndex=0;;){const r=Ro.exec(n),o=Ro.lastIndex;let a=r[1];const c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){hc(t,l===void 0?new H0(a,i,e):new G0(a,i,e));break}else{let f=t.map[a];f===void 0&&(f=new V0(a),hc(t,f)),t=f}}}class Ar{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){const r=e.getActiveUniform(t,s),o=e.getUniformLocation(t,r.name);W0(r,o,this)}}setValue(e,t,n,s){const r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){const s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,o=t.length;r!==o;++r){const a=t[r],c=n[a.id];c.needsUpdate!==!1&&a.setValue(e,c.value,s)}}static seqWithValue(e,t){const n=[];for(let s=0,r=e.length;s!==r;++s){const o=e[s];o.id in t&&n.push(o)}return n}}function uc(i,e,t){const n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}const X0=37297;let q0=0;function Y0(i,e){const t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){const a=o+1;n.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return n.join(`
`)}const fc=new Ke;function $0(i){ht._getMatrix(fc,ht.workingColorSpace,i);const e=`mat3( ${fc.elements.map(t=>t.toFixed(4))} )`;switch(ht.getTransfer(i)){case Rr:return[e,"LinearTransferOETF"];case gt:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function dc(i,e,t){const n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";const o=/ERROR: 0:(\d+)/.exec(r);if(o){const a=parseInt(o[1]);return t.toUpperCase()+`

`+r+`

`+Y0(i.getShaderSource(e),a)}else return r}function J0(i,e){const t=$0(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function Z0(i,e){let t;switch(e){case mu:t="Linear";break;case gu:t="Reinhard";break;case _u:t="Cineon";break;case Nc:t="ACESFilmic";break;case vu:t="AgX";break;case yu:t="Neutral";break;case xu:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const Mr=new I;function K0(){ht.getLuminanceCoefficients(Mr);const i=Mr.x.toFixed(4),e=Mr.y.toFixed(4),t=Mr.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function j0(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(bs).join(`
`)}function Q0(i){const e=[];for(const t in i){const n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function eg(i,e){const t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const r=i.getActiveAttrib(e,s),o=r.name;let a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:i.getAttribLocation(e,o),locationSize:a}}return t}function bs(i){return i!==""}function pc(i,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function mc(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const tg=/^[ \t]*#include +<([\w\d./]+)>/gm;function Aa(i){return i.replace(tg,ig)}const ng=new Map;function ig(i,e){let t=Qe[e];if(t===void 0){const n=ng.get(e);if(n!==void 0)t=Qe[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return Aa(t)}const sg=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function gc(i){return i.replace(sg,rg)}function rg(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function _c(i){let e=`precision ${i.precision} float;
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
#define LOW_PRECISION`),e}function og(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===Dc?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===Ic?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Nn&&(e="SHADOWMAP_TYPE_VSM"),e}function ag(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case ns:case is:e="ENVMAP_TYPE_CUBE";break;case Br:e="ENVMAP_TYPE_CUBE_UV";break}return e}function lg(i){let e="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case is:e="ENVMAP_MODE_REFRACTION";break}return e}function cg(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Uc:e="ENVMAP_BLENDING_MULTIPLY";break;case du:e="ENVMAP_BLENDING_MIX";break;case pu:e="ENVMAP_BLENDING_ADD";break}return e}function hg(i){const e=i.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function ug(i,e,t,n){const s=i.getContext(),r=t.defines;let o=t.vertexShader,a=t.fragmentShader;const c=og(t),l=ag(t),h=lg(t),f=cg(t),d=hg(t),p=j0(t),_=Q0(r),x=s.createProgram();let m,u,g=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_].filter(bs).join(`
`),m.length>0&&(m+=`
`),u=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_].filter(bs).join(`
`),u.length>0&&(u+=`
`)):(m=[_c(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(bs).join(`
`),u=[_c(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+h:"",t.envMap?"#define "+f:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Kn?"#define TONE_MAPPING":"",t.toneMapping!==Kn?Qe.tonemapping_pars_fragment:"",t.toneMapping!==Kn?Z0("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Qe.colorspace_pars_fragment,J0("linearToOutputTexel",t.outputColorSpace),K0(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(bs).join(`
`)),o=Aa(o),o=pc(o,t),o=mc(o,t),a=Aa(a),a=pc(a,t),a=mc(a,t),o=gc(o),a=gc(a),t.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,m=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,u=["#define varying in",t.glslVersion===fl?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===fl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+u);const E=g+m+o,v=g+u+a,C=uc(s,s.VERTEX_SHADER,E),P=uc(s,s.FRAGMENT_SHADER,v);s.attachShader(x,C),s.attachShader(x,P),t.index0AttributeName!==void 0?s.bindAttribLocation(x,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function L(T){if(i.debug.checkShaderErrors){const R=s.getProgramInfoLog(x)||"",D=s.getShaderInfoLog(C)||"",N=s.getShaderInfoLog(P)||"",O=R.trim(),G=D.trim(),q=N.trim();let z=!0,K=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(z=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,x,C,P);else{const ae=dc(s,C,"vertex"),ge=dc(s,P,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+T.name+`
Material Type: `+T.type+`

Program Info Log: `+O+`
`+ae+`
`+ge)}else O!==""?console.warn("THREE.WebGLProgram: Program Info Log:",O):(G===""||q==="")&&(K=!1);K&&(T.diagnostics={runnable:z,programLog:O,vertexShader:{log:G,prefix:m},fragmentShader:{log:q,prefix:u}})}s.deleteShader(C),s.deleteShader(P),w=new Ar(s,x),M=eg(s,x)}let w;this.getUniforms=function(){return w===void 0&&L(this),w};let M;this.getAttributes=function(){return M===void 0&&L(this),M};let y=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return y===!1&&(y=s.getProgramParameter(x,X0)),y},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=q0++,this.cacheKey=e,this.usedTimes=1,this.program=x,this.vertexShader=C,this.fragmentShader=P,this}let fg=0;class dg{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(e);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new pg(e),t.set(e,n)),n}}class pg{constructor(e){this.id=fg++,this.code=e,this.usedTimes=0}}function mg(i,e,t,n,s,r,o){const a=new $c,c=new dg,l=new Set,h=[],f=s.logarithmicDepthBuffer,d=s.vertexTextures;let p=s.precision;const _={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(M){return l.add(M),M===0?"uv":`uv${M}`}function m(M,y,T,R,D){const N=R.fog,O=D.geometry,G=M.isMeshStandardMaterial?R.environment:null,q=(M.isMeshStandardMaterial?t:e).get(M.envMap||G),z=q&&q.mapping===Br?q.image.height:null,K=_[M.type];M.precision!==null&&(p=s.getMaxPrecision(M.precision),p!==M.precision&&console.warn("THREE.WebGLProgram.getParameters:",M.precision,"not supported, using",p,"instead."));const ae=O.morphAttributes.position||O.morphAttributes.normal||O.morphAttributes.color,ge=ae!==void 0?ae.length:0;let Oe=0;O.morphAttributes.position!==void 0&&(Oe=1),O.morphAttributes.normal!==void 0&&(Oe=2),O.morphAttributes.color!==void 0&&(Oe=3);let qe,Je,Ze,j;if(K){const dt=Mn[K];qe=dt.vertexShader,Je=dt.fragmentShader}else qe=M.vertexShader,Je=M.fragmentShader,c.update(M),Ze=c.getVertexShaderID(M),j=c.getFragmentShaderID(M);const oe=i.getRenderTarget(),Ee=i.state.buffers.depth.getReversed(),Ie=D.isInstancedMesh===!0,be=D.isBatchedMesh===!0,je=!!M.map,ut=!!M.matcap,U=!!q,re=!!M.aoMap,se=!!M.lightMap,ee=!!M.bumpMap,Q=!!M.normalMap,Z=!!M.displacementMap,X=!!M.emissiveMap,W=!!M.metalnessMap,me=!!M.roughnessMap,ve=M.anisotropy>0,A=M.clearcoat>0,S=M.dispersion>0,B=M.iridescence>0,V=M.sheen>0,te=M.transmission>0,Y=ve&&!!M.anisotropyMap,we=A&&!!M.clearcoatMap,de=A&&!!M.clearcoatNormalMap,Te=A&&!!M.clearcoatRoughnessMap,Ae=B&&!!M.iridescenceMap,ce=B&&!!M.iridescenceThicknessMap,_e=V&&!!M.sheenColorMap,Ne=V&&!!M.sheenRoughnessMap,Re=!!M.specularMap,xe=!!M.specularColorMap,Xe=!!M.specularIntensityMap,F=te&&!!M.transmissionMap,ie=te&&!!M.thicknessMap,ue=!!M.gradientMap,Me=!!M.alphaMap,le=M.alphaTest>0,ne=!!M.alphaHash,Le=!!M.extensions;let Ye=Kn;M.toneMapped&&(oe===null||oe.isXRRenderTarget===!0)&&(Ye=i.toneMapping);const yt={shaderID:K,shaderType:M.type,shaderName:M.name,vertexShader:qe,fragmentShader:Je,defines:M.defines,customVertexShaderID:Ze,customFragmentShaderID:j,isRawShaderMaterial:M.isRawShaderMaterial===!0,glslVersion:M.glslVersion,precision:p,batching:be,batchingColor:be&&D._colorsTexture!==null,instancing:Ie,instancingColor:Ie&&D.instanceColor!==null,instancingMorph:Ie&&D.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:oe===null?i.outputColorSpace:oe.isXRRenderTarget===!0?oe.texture.colorSpace:ss,alphaToCoverage:!!M.alphaToCoverage,map:je,matcap:ut,envMap:U,envMapMode:U&&q.mapping,envMapCubeUVHeight:z,aoMap:re,lightMap:se,bumpMap:ee,normalMap:Q,displacementMap:d&&Z,emissiveMap:X,normalMapObjectSpace:Q&&M.normalMapType===bu,normalMapTangentSpace:Q&&M.normalMapType===Wc,metalnessMap:W,roughnessMap:me,anisotropy:ve,anisotropyMap:Y,clearcoat:A,clearcoatMap:we,clearcoatNormalMap:de,clearcoatRoughnessMap:Te,dispersion:S,iridescence:B,iridescenceMap:Ae,iridescenceThicknessMap:ce,sheen:V,sheenColorMap:_e,sheenRoughnessMap:Ne,specularMap:Re,specularColorMap:xe,specularIntensityMap:Xe,transmission:te,transmissionMap:F,thicknessMap:ie,gradientMap:ue,opaque:M.transparent===!1&&M.blending===Ki&&M.alphaToCoverage===!1,alphaMap:Me,alphaTest:le,alphaHash:ne,combine:M.combine,mapUv:je&&x(M.map.channel),aoMapUv:re&&x(M.aoMap.channel),lightMapUv:se&&x(M.lightMap.channel),bumpMapUv:ee&&x(M.bumpMap.channel),normalMapUv:Q&&x(M.normalMap.channel),displacementMapUv:Z&&x(M.displacementMap.channel),emissiveMapUv:X&&x(M.emissiveMap.channel),metalnessMapUv:W&&x(M.metalnessMap.channel),roughnessMapUv:me&&x(M.roughnessMap.channel),anisotropyMapUv:Y&&x(M.anisotropyMap.channel),clearcoatMapUv:we&&x(M.clearcoatMap.channel),clearcoatNormalMapUv:de&&x(M.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Te&&x(M.clearcoatRoughnessMap.channel),iridescenceMapUv:Ae&&x(M.iridescenceMap.channel),iridescenceThicknessMapUv:ce&&x(M.iridescenceThicknessMap.channel),sheenColorMapUv:_e&&x(M.sheenColorMap.channel),sheenRoughnessMapUv:Ne&&x(M.sheenRoughnessMap.channel),specularMapUv:Re&&x(M.specularMap.channel),specularColorMapUv:xe&&x(M.specularColorMap.channel),specularIntensityMapUv:Xe&&x(M.specularIntensityMap.channel),transmissionMapUv:F&&x(M.transmissionMap.channel),thicknessMapUv:ie&&x(M.thicknessMap.channel),alphaMapUv:Me&&x(M.alphaMap.channel),vertexTangents:!!O.attributes.tangent&&(Q||ve),vertexColors:M.vertexColors,vertexAlphas:M.vertexColors===!0&&!!O.attributes.color&&O.attributes.color.itemSize===4,pointsUvs:D.isPoints===!0&&!!O.attributes.uv&&(je||Me),fog:!!N,useFog:M.fog===!0,fogExp2:!!N&&N.isFogExp2,flatShading:M.flatShading===!0&&M.wireframe===!1,sizeAttenuation:M.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:Ee,skinning:D.isSkinnedMesh===!0,morphTargets:O.morphAttributes.position!==void 0,morphNormals:O.morphAttributes.normal!==void 0,morphColors:O.morphAttributes.color!==void 0,morphTargetsCount:ge,morphTextureStride:Oe,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbes:y.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:M.dithering,shadowMapEnabled:i.shadowMap.enabled&&T.length>0,shadowMapType:i.shadowMap.type,toneMapping:Ye,decodeVideoTexture:je&&M.map.isVideoTexture===!0&&ht.getTransfer(M.map.colorSpace)===gt,decodeVideoTextureEmissive:X&&M.emissiveMap.isVideoTexture===!0&&ht.getTransfer(M.emissiveMap.colorSpace)===gt,premultipliedAlpha:M.premultipliedAlpha,doubleSided:M.side===Pt,flipSided:M.side===qt,useDepthPacking:M.depthPacking>=0,depthPacking:M.depthPacking||0,index0AttributeName:M.index0AttributeName,extensionClipCullDistance:Le&&M.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Le&&M.extensions.multiDraw===!0||be)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:M.customProgramCacheKey()};return yt.vertexUv1s=l.has(1),yt.vertexUv2s=l.has(2),yt.vertexUv3s=l.has(3),l.clear(),yt}function u(M){const y=[];if(M.shaderID?y.push(M.shaderID):(y.push(M.customVertexShaderID),y.push(M.customFragmentShaderID)),M.defines!==void 0)for(const T in M.defines)y.push(T),y.push(M.defines[T]);return M.isRawShaderMaterial===!1&&(g(y,M),E(y,M),y.push(i.outputColorSpace)),y.push(M.customProgramCacheKey),y.join()}function g(M,y){M.push(y.precision),M.push(y.outputColorSpace),M.push(y.envMapMode),M.push(y.envMapCubeUVHeight),M.push(y.mapUv),M.push(y.alphaMapUv),M.push(y.lightMapUv),M.push(y.aoMapUv),M.push(y.bumpMapUv),M.push(y.normalMapUv),M.push(y.displacementMapUv),M.push(y.emissiveMapUv),M.push(y.metalnessMapUv),M.push(y.roughnessMapUv),M.push(y.anisotropyMapUv),M.push(y.clearcoatMapUv),M.push(y.clearcoatNormalMapUv),M.push(y.clearcoatRoughnessMapUv),M.push(y.iridescenceMapUv),M.push(y.iridescenceThicknessMapUv),M.push(y.sheenColorMapUv),M.push(y.sheenRoughnessMapUv),M.push(y.specularMapUv),M.push(y.specularColorMapUv),M.push(y.specularIntensityMapUv),M.push(y.transmissionMapUv),M.push(y.thicknessMapUv),M.push(y.combine),M.push(y.fogExp2),M.push(y.sizeAttenuation),M.push(y.morphTargetsCount),M.push(y.morphAttributeCount),M.push(y.numDirLights),M.push(y.numPointLights),M.push(y.numSpotLights),M.push(y.numSpotLightMaps),M.push(y.numHemiLights),M.push(y.numRectAreaLights),M.push(y.numDirLightShadows),M.push(y.numPointLightShadows),M.push(y.numSpotLightShadows),M.push(y.numSpotLightShadowsWithMaps),M.push(y.numLightProbes),M.push(y.shadowMapType),M.push(y.toneMapping),M.push(y.numClippingPlanes),M.push(y.numClipIntersection),M.push(y.depthPacking)}function E(M,y){a.disableAll(),y.supportsVertexTextures&&a.enable(0),y.instancing&&a.enable(1),y.instancingColor&&a.enable(2),y.instancingMorph&&a.enable(3),y.matcap&&a.enable(4),y.envMap&&a.enable(5),y.normalMapObjectSpace&&a.enable(6),y.normalMapTangentSpace&&a.enable(7),y.clearcoat&&a.enable(8),y.iridescence&&a.enable(9),y.alphaTest&&a.enable(10),y.vertexColors&&a.enable(11),y.vertexAlphas&&a.enable(12),y.vertexUv1s&&a.enable(13),y.vertexUv2s&&a.enable(14),y.vertexUv3s&&a.enable(15),y.vertexTangents&&a.enable(16),y.anisotropy&&a.enable(17),y.alphaHash&&a.enable(18),y.batching&&a.enable(19),y.dispersion&&a.enable(20),y.batchingColor&&a.enable(21),y.gradientMap&&a.enable(22),M.push(a.mask),a.disableAll(),y.fog&&a.enable(0),y.useFog&&a.enable(1),y.flatShading&&a.enable(2),y.logarithmicDepthBuffer&&a.enable(3),y.reversedDepthBuffer&&a.enable(4),y.skinning&&a.enable(5),y.morphTargets&&a.enable(6),y.morphNormals&&a.enable(7),y.morphColors&&a.enable(8),y.premultipliedAlpha&&a.enable(9),y.shadowMapEnabled&&a.enable(10),y.doubleSided&&a.enable(11),y.flipSided&&a.enable(12),y.useDepthPacking&&a.enable(13),y.dithering&&a.enable(14),y.transmission&&a.enable(15),y.sheen&&a.enable(16),y.opaque&&a.enable(17),y.pointsUvs&&a.enable(18),y.decodeVideoTexture&&a.enable(19),y.decodeVideoTextureEmissive&&a.enable(20),y.alphaToCoverage&&a.enable(21),M.push(a.mask)}function v(M){const y=_[M.type];let T;if(y){const R=Mn[y];T=Qu.clone(R.uniforms)}else T=M.uniforms;return T}function C(M,y){let T;for(let R=0,D=h.length;R<D;R++){const N=h[R];if(N.cacheKey===y){T=N,++T.usedTimes;break}}return T===void 0&&(T=new ug(i,y,M,r),h.push(T)),T}function P(M){if(--M.usedTimes===0){const y=h.indexOf(M);h[y]=h[h.length-1],h.pop(),M.destroy()}}function L(M){c.remove(M)}function w(){c.dispose()}return{getParameters:m,getProgramCacheKey:u,getUniforms:v,acquireProgram:C,releaseProgram:P,releaseShaderCache:L,programs:h,dispose:w}}function gg(){let i=new WeakMap;function e(o){return i.has(o)}function t(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,c){i.get(o)[a]=c}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function _g(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function xc(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function vc(){const i=[];let e=0;const t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function o(f,d,p,_,x,m){let u=i[e];return u===void 0?(u={id:f.id,object:f,geometry:d,material:p,groupOrder:_,renderOrder:f.renderOrder,z:x,group:m},i[e]=u):(u.id=f.id,u.object=f,u.geometry=d,u.material=p,u.groupOrder=_,u.renderOrder=f.renderOrder,u.z=x,u.group=m),e++,u}function a(f,d,p,_,x,m){const u=o(f,d,p,_,x,m);p.transmission>0?n.push(u):p.transparent===!0?s.push(u):t.push(u)}function c(f,d,p,_,x,m){const u=o(f,d,p,_,x,m);p.transmission>0?n.unshift(u):p.transparent===!0?s.unshift(u):t.unshift(u)}function l(f,d){t.length>1&&t.sort(f||_g),n.length>1&&n.sort(d||xc),s.length>1&&s.sort(d||xc)}function h(){for(let f=e,d=i.length;f<d;f++){const p=i[f];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:a,unshift:c,finish:h,sort:l}}function xg(){let i=new WeakMap;function e(n,s){const r=i.get(n);let o;return r===void 0?(o=new vc,i.set(n,[o])):s>=r.length?(o=new vc,r.push(o)):o=r[s],o}function t(){i=new WeakMap}return{get:e,dispose:t}}function vg(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new I,color:new Ue};break;case"SpotLight":t={position:new I,direction:new I,color:new Ue,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new I,color:new Ue,distance:0,decay:0};break;case"HemisphereLight":t={direction:new I,skyColor:new Ue,groundColor:new Ue};break;case"RectAreaLight":t={color:new Ue,position:new I,halfWidth:new I,halfHeight:new I};break}return i[e.id]=t,t}}}function yg(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new fe};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new fe};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new fe,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}let Mg=0;function Sg(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function Eg(i){const e=new vg,t=yg(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new I);const s=new I,r=new lt,o=new lt;function a(l){let h=0,f=0,d=0;for(let M=0;M<9;M++)n.probe[M].set(0,0,0);let p=0,_=0,x=0,m=0,u=0,g=0,E=0,v=0,C=0,P=0,L=0;l.sort(Sg);for(let M=0,y=l.length;M<y;M++){const T=l[M],R=T.color,D=T.intensity,N=T.distance,O=T.shadow&&T.shadow.map?T.shadow.map.texture:null;if(T.isAmbientLight)h+=R.r*D,f+=R.g*D,d+=R.b*D;else if(T.isLightProbe){for(let G=0;G<9;G++)n.probe[G].addScaledVector(T.sh.coefficients[G],D);L++}else if(T.isDirectionalLight){const G=e.get(T);if(G.color.copy(T.color).multiplyScalar(T.intensity),T.castShadow){const q=T.shadow,z=t.get(T);z.shadowIntensity=q.intensity,z.shadowBias=q.bias,z.shadowNormalBias=q.normalBias,z.shadowRadius=q.radius,z.shadowMapSize=q.mapSize,n.directionalShadow[p]=z,n.directionalShadowMap[p]=O,n.directionalShadowMatrix[p]=T.shadow.matrix,g++}n.directional[p]=G,p++}else if(T.isSpotLight){const G=e.get(T);G.position.setFromMatrixPosition(T.matrixWorld),G.color.copy(R).multiplyScalar(D),G.distance=N,G.coneCos=Math.cos(T.angle),G.penumbraCos=Math.cos(T.angle*(1-T.penumbra)),G.decay=T.decay,n.spot[x]=G;const q=T.shadow;if(T.map&&(n.spotLightMap[C]=T.map,C++,q.updateMatrices(T),T.castShadow&&P++),n.spotLightMatrix[x]=q.matrix,T.castShadow){const z=t.get(T);z.shadowIntensity=q.intensity,z.shadowBias=q.bias,z.shadowNormalBias=q.normalBias,z.shadowRadius=q.radius,z.shadowMapSize=q.mapSize,n.spotShadow[x]=z,n.spotShadowMap[x]=O,v++}x++}else if(T.isRectAreaLight){const G=e.get(T);G.color.copy(R).multiplyScalar(D),G.halfWidth.set(T.width*.5,0,0),G.halfHeight.set(0,T.height*.5,0),n.rectArea[m]=G,m++}else if(T.isPointLight){const G=e.get(T);if(G.color.copy(T.color).multiplyScalar(T.intensity),G.distance=T.distance,G.decay=T.decay,T.castShadow){const q=T.shadow,z=t.get(T);z.shadowIntensity=q.intensity,z.shadowBias=q.bias,z.shadowNormalBias=q.normalBias,z.shadowRadius=q.radius,z.shadowMapSize=q.mapSize,z.shadowCameraNear=q.camera.near,z.shadowCameraFar=q.camera.far,n.pointShadow[_]=z,n.pointShadowMap[_]=O,n.pointShadowMatrix[_]=T.shadow.matrix,E++}n.point[_]=G,_++}else if(T.isHemisphereLight){const G=e.get(T);G.skyColor.copy(T.color).multiplyScalar(D),G.groundColor.copy(T.groundColor).multiplyScalar(D),n.hemi[u]=G,u++}}m>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=ye.LTC_FLOAT_1,n.rectAreaLTC2=ye.LTC_FLOAT_2):(n.rectAreaLTC1=ye.LTC_HALF_1,n.rectAreaLTC2=ye.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=f,n.ambient[2]=d;const w=n.hash;(w.directionalLength!==p||w.pointLength!==_||w.spotLength!==x||w.rectAreaLength!==m||w.hemiLength!==u||w.numDirectionalShadows!==g||w.numPointShadows!==E||w.numSpotShadows!==v||w.numSpotMaps!==C||w.numLightProbes!==L)&&(n.directional.length=p,n.spot.length=x,n.rectArea.length=m,n.point.length=_,n.hemi.length=u,n.directionalShadow.length=g,n.directionalShadowMap.length=g,n.pointShadow.length=E,n.pointShadowMap.length=E,n.spotShadow.length=v,n.spotShadowMap.length=v,n.directionalShadowMatrix.length=g,n.pointShadowMatrix.length=E,n.spotLightMatrix.length=v+C-P,n.spotLightMap.length=C,n.numSpotLightShadowsWithMaps=P,n.numLightProbes=L,w.directionalLength=p,w.pointLength=_,w.spotLength=x,w.rectAreaLength=m,w.hemiLength=u,w.numDirectionalShadows=g,w.numPointShadows=E,w.numSpotShadows=v,w.numSpotMaps=C,w.numLightProbes=L,n.version=Mg++)}function c(l,h){let f=0,d=0,p=0,_=0,x=0;const m=h.matrixWorldInverse;for(let u=0,g=l.length;u<g;u++){const E=l[u];if(E.isDirectionalLight){const v=n.directional[f];v.direction.setFromMatrixPosition(E.matrixWorld),s.setFromMatrixPosition(E.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(m),f++}else if(E.isSpotLight){const v=n.spot[p];v.position.setFromMatrixPosition(E.matrixWorld),v.position.applyMatrix4(m),v.direction.setFromMatrixPosition(E.matrixWorld),s.setFromMatrixPosition(E.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(m),p++}else if(E.isRectAreaLight){const v=n.rectArea[_];v.position.setFromMatrixPosition(E.matrixWorld),v.position.applyMatrix4(m),o.identity(),r.copy(E.matrixWorld),r.premultiply(m),o.extractRotation(r),v.halfWidth.set(E.width*.5,0,0),v.halfHeight.set(0,E.height*.5,0),v.halfWidth.applyMatrix4(o),v.halfHeight.applyMatrix4(o),_++}else if(E.isPointLight){const v=n.point[d];v.position.setFromMatrixPosition(E.matrixWorld),v.position.applyMatrix4(m),d++}else if(E.isHemisphereLight){const v=n.hemi[x];v.direction.setFromMatrixPosition(E.matrixWorld),v.direction.transformDirection(m),x++}}}return{setup:a,setupView:c,state:n}}function yc(i){const e=new Eg(i),t=[],n=[];function s(h){l.camera=h,t.length=0,n.length=0}function r(h){t.push(h)}function o(h){n.push(h)}function a(){e.setup(t)}function c(h){e.setupView(t,h)}const l={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:l,setupLights:a,setupLightsView:c,pushLight:r,pushShadow:o}}function bg(i){let e=new WeakMap;function t(s,r=0){const o=e.get(s);let a;return o===void 0?(a=new yc(i),e.set(s,[a])):r>=o.length?(a=new yc(i),o.push(a)):a=o[r],a}function n(){e=new WeakMap}return{get:t,dispose:n}}const wg=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Tg=`uniform sampler2D shadow_pass;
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
}`;function Ag(i,e,t){let n=new Wa;const s=new fe,r=new fe,o=new xt,a=new Zf({depthPacking:Eu}),c=new Kf,l={},h=t.maxTextureSize,f={[jn]:qt,[qt]:jn,[Pt]:Pt},d=new Qn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new fe},radius:{value:4}},vertexShader:wg,fragmentShader:Tg}),p=d.clone();p.defines.HORIZONTAL_PASS=1;const _=new Ct;_.setAttribute("position",new Yt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const x=new De(_,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Dc;let u=this.type;this.render=function(P,L,w){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||P.length===0)return;const M=i.getRenderTarget(),y=i.getActiveCubeFace(),T=i.getActiveMipmapLevel(),R=i.state;R.setBlending(Jn),R.buffers.depth.getReversed()===!0?R.buffers.color.setClear(0,0,0,0):R.buffers.color.setClear(1,1,1,1),R.buffers.depth.setTest(!0),R.setScissorTest(!1);const D=u!==Nn&&this.type===Nn,N=u===Nn&&this.type!==Nn;for(let O=0,G=P.length;O<G;O++){const q=P[O],z=q.shadow;if(z===void 0){console.warn("THREE.WebGLShadowMap:",q,"has no shadow.");continue}if(z.autoUpdate===!1&&z.needsUpdate===!1)continue;s.copy(z.mapSize);const K=z.getFrameExtents();if(s.multiply(K),r.copy(z.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/K.x),s.x=r.x*K.x,z.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/K.y),s.y=r.y*K.y,z.mapSize.y=r.y)),z.map===null||D===!0||N===!0){const ge=this.type!==Nn?{minFilter:rn,magFilter:rn}:{};z.map!==null&&z.map.dispose(),z.map=new Si(s.x,s.y,ge),z.map.texture.name=q.name+".shadowMap",z.camera.updateProjectionMatrix()}i.setRenderTarget(z.map),i.clear();const ae=z.getViewportCount();for(let ge=0;ge<ae;ge++){const Oe=z.getViewport(ge);o.set(r.x*Oe.x,r.y*Oe.y,r.x*Oe.z,r.y*Oe.w),R.viewport(o),z.updateMatrices(q,ge),n=z.getFrustum(),v(L,w,z.camera,q,this.type)}z.isPointLightShadow!==!0&&this.type===Nn&&g(z,w),z.needsUpdate=!1}u=this.type,m.needsUpdate=!1,i.setRenderTarget(M,y,T)};function g(P,L){const w=e.update(x);d.defines.VSM_SAMPLES!==P.blurSamples&&(d.defines.VSM_SAMPLES=P.blurSamples,p.defines.VSM_SAMPLES=P.blurSamples,d.needsUpdate=!0,p.needsUpdate=!0),P.mapPass===null&&(P.mapPass=new Si(s.x,s.y)),d.uniforms.shadow_pass.value=P.map.texture,d.uniforms.resolution.value=P.mapSize,d.uniforms.radius.value=P.radius,i.setRenderTarget(P.mapPass),i.clear(),i.renderBufferDirect(L,null,w,d,x,null),p.uniforms.shadow_pass.value=P.mapPass.texture,p.uniforms.resolution.value=P.mapSize,p.uniforms.radius.value=P.radius,i.setRenderTarget(P.map),i.clear(),i.renderBufferDirect(L,null,w,p,x,null)}function E(P,L,w,M){let y=null;const T=w.isPointLight===!0?P.customDistanceMaterial:P.customDepthMaterial;if(T!==void 0)y=T;else if(y=w.isPointLight===!0?c:a,i.localClippingEnabled&&L.clipShadows===!0&&Array.isArray(L.clippingPlanes)&&L.clippingPlanes.length!==0||L.displacementMap&&L.displacementScale!==0||L.alphaMap&&L.alphaTest>0||L.map&&L.alphaTest>0||L.alphaToCoverage===!0){const R=y.uuid,D=L.uuid;let N=l[R];N===void 0&&(N={},l[R]=N);let O=N[D];O===void 0&&(O=y.clone(),N[D]=O,L.addEventListener("dispose",C)),y=O}if(y.visible=L.visible,y.wireframe=L.wireframe,M===Nn?y.side=L.shadowSide!==null?L.shadowSide:L.side:y.side=L.shadowSide!==null?L.shadowSide:f[L.side],y.alphaMap=L.alphaMap,y.alphaTest=L.alphaToCoverage===!0?.5:L.alphaTest,y.map=L.map,y.clipShadows=L.clipShadows,y.clippingPlanes=L.clippingPlanes,y.clipIntersection=L.clipIntersection,y.displacementMap=L.displacementMap,y.displacementScale=L.displacementScale,y.displacementBias=L.displacementBias,y.wireframeLinewidth=L.wireframeLinewidth,y.linewidth=L.linewidth,w.isPointLight===!0&&y.isMeshDistanceMaterial===!0){const R=i.properties.get(y);R.light=w}return y}function v(P,L,w,M,y){if(P.visible===!1)return;if(P.layers.test(L.layers)&&(P.isMesh||P.isLine||P.isPoints)&&(P.castShadow||P.receiveShadow&&y===Nn)&&(!P.frustumCulled||n.intersectsObject(P))){P.modelViewMatrix.multiplyMatrices(w.matrixWorldInverse,P.matrixWorld);const D=e.update(P),N=P.material;if(Array.isArray(N)){const O=D.groups;for(let G=0,q=O.length;G<q;G++){const z=O[G],K=N[z.materialIndex];if(K&&K.visible){const ae=E(P,K,M,y);P.onBeforeShadow(i,P,L,w,D,ae,z),i.renderBufferDirect(w,null,D,ae,P,z),P.onAfterShadow(i,P,L,w,D,ae,z)}}}else if(N.visible){const O=E(P,N,M,y);P.onBeforeShadow(i,P,L,w,D,O,null),i.renderBufferDirect(w,null,D,O,P,null),P.onAfterShadow(i,P,L,w,D,O,null)}}const R=P.children;for(let D=0,N=R.length;D<N;D++)v(R[D],L,w,M,y)}function C(P){P.target.removeEventListener("dispose",C);for(const w in l){const M=l[w],y=P.target.uuid;y in M&&(M[y].dispose(),delete M[y])}}}const Cg={[Bo]:zo,[ko]:Vo,[Ho]:Wo,[ts]:Go,[zo]:Bo,[Vo]:ko,[Wo]:Ho,[Go]:ts};function Rg(i,e){function t(){let F=!1;const ie=new xt;let ue=null;const Me=new xt(0,0,0,0);return{setMask:function(le){ue!==le&&!F&&(i.colorMask(le,le,le,le),ue=le)},setLocked:function(le){F=le},setClear:function(le,ne,Le,Ye,yt){yt===!0&&(le*=Ye,ne*=Ye,Le*=Ye),ie.set(le,ne,Le,Ye),Me.equals(ie)===!1&&(i.clearColor(le,ne,Le,Ye),Me.copy(ie))},reset:function(){F=!1,ue=null,Me.set(-1,0,0,0)}}}function n(){let F=!1,ie=!1,ue=null,Me=null,le=null;return{setReversed:function(ne){if(ie!==ne){const Le=e.get("EXT_clip_control");ne?Le.clipControlEXT(Le.LOWER_LEFT_EXT,Le.ZERO_TO_ONE_EXT):Le.clipControlEXT(Le.LOWER_LEFT_EXT,Le.NEGATIVE_ONE_TO_ONE_EXT),ie=ne;const Ye=le;le=null,this.setClear(Ye)}},getReversed:function(){return ie},setTest:function(ne){ne?oe(i.DEPTH_TEST):Ee(i.DEPTH_TEST)},setMask:function(ne){ue!==ne&&!F&&(i.depthMask(ne),ue=ne)},setFunc:function(ne){if(ie&&(ne=Cg[ne]),Me!==ne){switch(ne){case Bo:i.depthFunc(i.NEVER);break;case zo:i.depthFunc(i.ALWAYS);break;case ko:i.depthFunc(i.LESS);break;case ts:i.depthFunc(i.LEQUAL);break;case Ho:i.depthFunc(i.EQUAL);break;case Go:i.depthFunc(i.GEQUAL);break;case Vo:i.depthFunc(i.GREATER);break;case Wo:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}Me=ne}},setLocked:function(ne){F=ne},setClear:function(ne){le!==ne&&(ie&&(ne=1-ne),i.clearDepth(ne),le=ne)},reset:function(){F=!1,ue=null,Me=null,le=null,ie=!1}}}function s(){let F=!1,ie=null,ue=null,Me=null,le=null,ne=null,Le=null,Ye=null,yt=null;return{setTest:function(dt){F||(dt?oe(i.STENCIL_TEST):Ee(i.STENCIL_TEST))},setMask:function(dt){ie!==dt&&!F&&(i.stencilMask(dt),ie=dt)},setFunc:function(dt,Rn,yn){(ue!==dt||Me!==Rn||le!==yn)&&(i.stencilFunc(dt,Rn,yn),ue=dt,Me=Rn,le=yn)},setOp:function(dt,Rn,yn){(ne!==dt||Le!==Rn||Ye!==yn)&&(i.stencilOp(dt,Rn,yn),ne=dt,Le=Rn,Ye=yn)},setLocked:function(dt){F=dt},setClear:function(dt){yt!==dt&&(i.clearStencil(dt),yt=dt)},reset:function(){F=!1,ie=null,ue=null,Me=null,le=null,ne=null,Le=null,Ye=null,yt=null}}}const r=new t,o=new n,a=new s,c=new WeakMap,l=new WeakMap;let h={},f={},d=new WeakMap,p=[],_=null,x=!1,m=null,u=null,g=null,E=null,v=null,C=null,P=null,L=new Ue(0,0,0),w=0,M=!1,y=null,T=null,R=null,D=null,N=null;const O=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let G=!1,q=0;const z=i.getParameter(i.VERSION);z.indexOf("WebGL")!==-1?(q=parseFloat(/^WebGL (\d)/.exec(z)[1]),G=q>=1):z.indexOf("OpenGL ES")!==-1&&(q=parseFloat(/^OpenGL ES (\d)/.exec(z)[1]),G=q>=2);let K=null,ae={};const ge=i.getParameter(i.SCISSOR_BOX),Oe=i.getParameter(i.VIEWPORT),qe=new xt().fromArray(ge),Je=new xt().fromArray(Oe);function Ze(F,ie,ue,Me){const le=new Uint8Array(4),ne=i.createTexture();i.bindTexture(F,ne),i.texParameteri(F,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(F,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Le=0;Le<ue;Le++)F===i.TEXTURE_3D||F===i.TEXTURE_2D_ARRAY?i.texImage3D(ie,0,i.RGBA,1,1,Me,0,i.RGBA,i.UNSIGNED_BYTE,le):i.texImage2D(ie+Le,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,le);return ne}const j={};j[i.TEXTURE_2D]=Ze(i.TEXTURE_2D,i.TEXTURE_2D,1),j[i.TEXTURE_CUBE_MAP]=Ze(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),j[i.TEXTURE_2D_ARRAY]=Ze(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),j[i.TEXTURE_3D]=Ze(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),oe(i.DEPTH_TEST),o.setFunc(ts),ee(!1),Q(ll),oe(i.CULL_FACE),re(Jn);function oe(F){h[F]!==!0&&(i.enable(F),h[F]=!0)}function Ee(F){h[F]!==!1&&(i.disable(F),h[F]=!1)}function Ie(F,ie){return f[F]!==ie?(i.bindFramebuffer(F,ie),f[F]=ie,F===i.DRAW_FRAMEBUFFER&&(f[i.FRAMEBUFFER]=ie),F===i.FRAMEBUFFER&&(f[i.DRAW_FRAMEBUFFER]=ie),!0):!1}function be(F,ie){let ue=p,Me=!1;if(F){ue=d.get(ie),ue===void 0&&(ue=[],d.set(ie,ue));const le=F.textures;if(ue.length!==le.length||ue[0]!==i.COLOR_ATTACHMENT0){for(let ne=0,Le=le.length;ne<Le;ne++)ue[ne]=i.COLOR_ATTACHMENT0+ne;ue.length=le.length,Me=!0}}else ue[0]!==i.BACK&&(ue[0]=i.BACK,Me=!0);Me&&i.drawBuffers(ue)}function je(F){return _!==F?(i.useProgram(F),_=F,!0):!1}const ut={[fi]:i.FUNC_ADD,[Zh]:i.FUNC_SUBTRACT,[Kh]:i.FUNC_REVERSE_SUBTRACT};ut[jh]=i.MIN,ut[Qh]=i.MAX;const U={[eu]:i.ZERO,[tu]:i.ONE,[nu]:i.SRC_COLOR,[Fo]:i.SRC_ALPHA,[lu]:i.SRC_ALPHA_SATURATE,[ou]:i.DST_COLOR,[su]:i.DST_ALPHA,[iu]:i.ONE_MINUS_SRC_COLOR,[Oo]:i.ONE_MINUS_SRC_ALPHA,[au]:i.ONE_MINUS_DST_COLOR,[ru]:i.ONE_MINUS_DST_ALPHA,[cu]:i.CONSTANT_COLOR,[hu]:i.ONE_MINUS_CONSTANT_COLOR,[uu]:i.CONSTANT_ALPHA,[fu]:i.ONE_MINUS_CONSTANT_ALPHA};function re(F,ie,ue,Me,le,ne,Le,Ye,yt,dt){if(F===Jn){x===!0&&(Ee(i.BLEND),x=!1);return}if(x===!1&&(oe(i.BLEND),x=!0),F!==Jh){if(F!==m||dt!==M){if((u!==fi||v!==fi)&&(i.blendEquation(i.FUNC_ADD),u=fi,v=fi),dt)switch(F){case Ki:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Zn:i.blendFunc(i.ONE,i.ONE);break;case cl:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case hl:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",F);break}else switch(F){case Ki:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Zn:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case cl:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case hl:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",F);break}g=null,E=null,C=null,P=null,L.set(0,0,0),w=0,m=F,M=dt}return}le=le||ie,ne=ne||ue,Le=Le||Me,(ie!==u||le!==v)&&(i.blendEquationSeparate(ut[ie],ut[le]),u=ie,v=le),(ue!==g||Me!==E||ne!==C||Le!==P)&&(i.blendFuncSeparate(U[ue],U[Me],U[ne],U[Le]),g=ue,E=Me,C=ne,P=Le),(Ye.equals(L)===!1||yt!==w)&&(i.blendColor(Ye.r,Ye.g,Ye.b,yt),L.copy(Ye),w=yt),m=F,M=!1}function se(F,ie){F.side===Pt?Ee(i.CULL_FACE):oe(i.CULL_FACE);let ue=F.side===qt;ie&&(ue=!ue),ee(ue),F.blending===Ki&&F.transparent===!1?re(Jn):re(F.blending,F.blendEquation,F.blendSrc,F.blendDst,F.blendEquationAlpha,F.blendSrcAlpha,F.blendDstAlpha,F.blendColor,F.blendAlpha,F.premultipliedAlpha),o.setFunc(F.depthFunc),o.setTest(F.depthTest),o.setMask(F.depthWrite),r.setMask(F.colorWrite);const Me=F.stencilWrite;a.setTest(Me),Me&&(a.setMask(F.stencilWriteMask),a.setFunc(F.stencilFunc,F.stencilRef,F.stencilFuncMask),a.setOp(F.stencilFail,F.stencilZFail,F.stencilZPass)),X(F.polygonOffset,F.polygonOffsetFactor,F.polygonOffsetUnits),F.alphaToCoverage===!0?oe(i.SAMPLE_ALPHA_TO_COVERAGE):Ee(i.SAMPLE_ALPHA_TO_COVERAGE)}function ee(F){y!==F&&(F?i.frontFace(i.CW):i.frontFace(i.CCW),y=F)}function Q(F){F!==Yh?(oe(i.CULL_FACE),F!==T&&(F===ll?i.cullFace(i.BACK):F===$h?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Ee(i.CULL_FACE),T=F}function Z(F){F!==R&&(G&&i.lineWidth(F),R=F)}function X(F,ie,ue){F?(oe(i.POLYGON_OFFSET_FILL),(D!==ie||N!==ue)&&(i.polygonOffset(ie,ue),D=ie,N=ue)):Ee(i.POLYGON_OFFSET_FILL)}function W(F){F?oe(i.SCISSOR_TEST):Ee(i.SCISSOR_TEST)}function me(F){F===void 0&&(F=i.TEXTURE0+O-1),K!==F&&(i.activeTexture(F),K=F)}function ve(F,ie,ue){ue===void 0&&(K===null?ue=i.TEXTURE0+O-1:ue=K);let Me=ae[ue];Me===void 0&&(Me={type:void 0,texture:void 0},ae[ue]=Me),(Me.type!==F||Me.texture!==ie)&&(K!==ue&&(i.activeTexture(ue),K=ue),i.bindTexture(F,ie||j[F]),Me.type=F,Me.texture=ie)}function A(){const F=ae[K];F!==void 0&&F.type!==void 0&&(i.bindTexture(F.type,null),F.type=void 0,F.texture=void 0)}function S(){try{i.compressedTexImage2D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function B(){try{i.compressedTexImage3D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function V(){try{i.texSubImage2D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function te(){try{i.texSubImage3D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Y(){try{i.compressedTexSubImage2D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function we(){try{i.compressedTexSubImage3D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function de(){try{i.texStorage2D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Te(){try{i.texStorage3D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Ae(){try{i.texImage2D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function ce(){try{i.texImage3D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function _e(F){qe.equals(F)===!1&&(i.scissor(F.x,F.y,F.z,F.w),qe.copy(F))}function Ne(F){Je.equals(F)===!1&&(i.viewport(F.x,F.y,F.z,F.w),Je.copy(F))}function Re(F,ie){let ue=l.get(ie);ue===void 0&&(ue=new WeakMap,l.set(ie,ue));let Me=ue.get(F);Me===void 0&&(Me=i.getUniformBlockIndex(ie,F.name),ue.set(F,Me))}function xe(F,ie){const Me=l.get(ie).get(F);c.get(ie)!==Me&&(i.uniformBlockBinding(ie,Me,F.__bindingPointIndex),c.set(ie,Me))}function Xe(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},K=null,ae={},f={},d=new WeakMap,p=[],_=null,x=!1,m=null,u=null,g=null,E=null,v=null,C=null,P=null,L=new Ue(0,0,0),w=0,M=!1,y=null,T=null,R=null,D=null,N=null,qe.set(0,0,i.canvas.width,i.canvas.height),Je.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:oe,disable:Ee,bindFramebuffer:Ie,drawBuffers:be,useProgram:je,setBlending:re,setMaterial:se,setFlipSided:ee,setCullFace:Q,setLineWidth:Z,setPolygonOffset:X,setScissorTest:W,activeTexture:me,bindTexture:ve,unbindTexture:A,compressedTexImage2D:S,compressedTexImage3D:B,texImage2D:Ae,texImage3D:ce,updateUBOMapping:Re,uniformBlockBinding:xe,texStorage2D:de,texStorage3D:Te,texSubImage2D:V,texSubImage3D:te,compressedTexSubImage2D:Y,compressedTexSubImage3D:we,scissor:_e,viewport:Ne,reset:Xe}}function Pg(i,e,t,n,s,r,o){const a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new fe,h=new WeakMap;let f;const d=new WeakMap;let p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function _(A,S){return p?new OffscreenCanvas(A,S):Lr("canvas")}function x(A,S,B){let V=1;const te=ve(A);if((te.width>B||te.height>B)&&(V=B/Math.max(te.width,te.height)),V<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){const Y=Math.floor(V*te.width),we=Math.floor(V*te.height);f===void 0&&(f=_(Y,we));const de=S?_(Y,we):f;return de.width=Y,de.height=we,de.getContext("2d").drawImage(A,0,0,Y,we),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+te.width+"x"+te.height+") to ("+Y+"x"+we+")."),de}else return"data"in A&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+te.width+"x"+te.height+")."),A;return A}function m(A){return A.generateMipmaps}function u(A){i.generateMipmap(A)}function g(A){return A.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?i.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function E(A,S,B,V,te=!1){if(A!==null){if(i[A]!==void 0)return i[A];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let Y=S;if(S===i.RED&&(B===i.FLOAT&&(Y=i.R32F),B===i.HALF_FLOAT&&(Y=i.R16F),B===i.UNSIGNED_BYTE&&(Y=i.R8)),S===i.RED_INTEGER&&(B===i.UNSIGNED_BYTE&&(Y=i.R8UI),B===i.UNSIGNED_SHORT&&(Y=i.R16UI),B===i.UNSIGNED_INT&&(Y=i.R32UI),B===i.BYTE&&(Y=i.R8I),B===i.SHORT&&(Y=i.R16I),B===i.INT&&(Y=i.R32I)),S===i.RG&&(B===i.FLOAT&&(Y=i.RG32F),B===i.HALF_FLOAT&&(Y=i.RG16F),B===i.UNSIGNED_BYTE&&(Y=i.RG8)),S===i.RG_INTEGER&&(B===i.UNSIGNED_BYTE&&(Y=i.RG8UI),B===i.UNSIGNED_SHORT&&(Y=i.RG16UI),B===i.UNSIGNED_INT&&(Y=i.RG32UI),B===i.BYTE&&(Y=i.RG8I),B===i.SHORT&&(Y=i.RG16I),B===i.INT&&(Y=i.RG32I)),S===i.RGB_INTEGER&&(B===i.UNSIGNED_BYTE&&(Y=i.RGB8UI),B===i.UNSIGNED_SHORT&&(Y=i.RGB16UI),B===i.UNSIGNED_INT&&(Y=i.RGB32UI),B===i.BYTE&&(Y=i.RGB8I),B===i.SHORT&&(Y=i.RGB16I),B===i.INT&&(Y=i.RGB32I)),S===i.RGBA_INTEGER&&(B===i.UNSIGNED_BYTE&&(Y=i.RGBA8UI),B===i.UNSIGNED_SHORT&&(Y=i.RGBA16UI),B===i.UNSIGNED_INT&&(Y=i.RGBA32UI),B===i.BYTE&&(Y=i.RGBA8I),B===i.SHORT&&(Y=i.RGBA16I),B===i.INT&&(Y=i.RGBA32I)),S===i.RGB&&(B===i.UNSIGNED_INT_5_9_9_9_REV&&(Y=i.RGB9_E5),B===i.UNSIGNED_INT_10F_11F_11F_REV&&(Y=i.R11F_G11F_B10F)),S===i.RGBA){const we=te?Rr:ht.getTransfer(V);B===i.FLOAT&&(Y=i.RGBA32F),B===i.HALF_FLOAT&&(Y=i.RGBA16F),B===i.UNSIGNED_BYTE&&(Y=we===gt?i.SRGB8_ALPHA8:i.RGBA8),B===i.UNSIGNED_SHORT_4_4_4_4&&(Y=i.RGBA4),B===i.UNSIGNED_SHORT_5_5_5_1&&(Y=i.RGB5_A1)}return(Y===i.R16F||Y===i.R32F||Y===i.RG16F||Y===i.RG32F||Y===i.RGBA16F||Y===i.RGBA32F)&&e.get("EXT_color_buffer_float"),Y}function v(A,S){let B;return A?S===null||S===Mi||S===Is?B=i.DEPTH24_STENCIL8:S===wn?B=i.DEPTH32F_STENCIL8:S===Ds&&(B=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===Mi||S===Is?B=i.DEPTH_COMPONENT24:S===wn?B=i.DEPTH_COMPONENT32F:S===Ds&&(B=i.DEPTH_COMPONENT16),B}function C(A,S){return m(A)===!0||A.isFramebufferTexture&&A.minFilter!==rn&&A.minFilter!==bn?Math.log2(Math.max(S.width,S.height))+1:A.mipmaps!==void 0&&A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?S.mipmaps.length:1}function P(A){const S=A.target;S.removeEventListener("dispose",P),w(S),S.isVideoTexture&&h.delete(S)}function L(A){const S=A.target;S.removeEventListener("dispose",L),y(S)}function w(A){const S=n.get(A);if(S.__webglInit===void 0)return;const B=A.source,V=d.get(B);if(V){const te=V[S.__cacheKey];te.usedTimes--,te.usedTimes===0&&M(A),Object.keys(V).length===0&&d.delete(B)}n.remove(A)}function M(A){const S=n.get(A);i.deleteTexture(S.__webglTexture);const B=A.source,V=d.get(B);delete V[S.__cacheKey],o.memory.textures--}function y(A){const S=n.get(A);if(A.depthTexture&&(A.depthTexture.dispose(),n.remove(A.depthTexture)),A.isWebGLCubeRenderTarget)for(let V=0;V<6;V++){if(Array.isArray(S.__webglFramebuffer[V]))for(let te=0;te<S.__webglFramebuffer[V].length;te++)i.deleteFramebuffer(S.__webglFramebuffer[V][te]);else i.deleteFramebuffer(S.__webglFramebuffer[V]);S.__webglDepthbuffer&&i.deleteRenderbuffer(S.__webglDepthbuffer[V])}else{if(Array.isArray(S.__webglFramebuffer))for(let V=0;V<S.__webglFramebuffer.length;V++)i.deleteFramebuffer(S.__webglFramebuffer[V]);else i.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&i.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&i.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let V=0;V<S.__webglColorRenderbuffer.length;V++)S.__webglColorRenderbuffer[V]&&i.deleteRenderbuffer(S.__webglColorRenderbuffer[V]);S.__webglDepthRenderbuffer&&i.deleteRenderbuffer(S.__webglDepthRenderbuffer)}const B=A.textures;for(let V=0,te=B.length;V<te;V++){const Y=n.get(B[V]);Y.__webglTexture&&(i.deleteTexture(Y.__webglTexture),o.memory.textures--),n.remove(B[V])}n.remove(A)}let T=0;function R(){T=0}function D(){const A=T;return A>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+A+" texture units while this GPU supports only "+s.maxTextures),T+=1,A}function N(A){const S=[];return S.push(A.wrapS),S.push(A.wrapT),S.push(A.wrapR||0),S.push(A.magFilter),S.push(A.minFilter),S.push(A.anisotropy),S.push(A.internalFormat),S.push(A.format),S.push(A.type),S.push(A.generateMipmaps),S.push(A.premultiplyAlpha),S.push(A.flipY),S.push(A.unpackAlignment),S.push(A.colorSpace),S.join()}function O(A,S){const B=n.get(A);if(A.isVideoTexture&&W(A),A.isRenderTargetTexture===!1&&A.isExternalTexture!==!0&&A.version>0&&B.__version!==A.version){const V=A.image;if(V===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(V.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{j(B,A,S);return}}else A.isExternalTexture&&(B.__webglTexture=A.sourceTexture?A.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,B.__webglTexture,i.TEXTURE0+S)}function G(A,S){const B=n.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&B.__version!==A.version){j(B,A,S);return}t.bindTexture(i.TEXTURE_2D_ARRAY,B.__webglTexture,i.TEXTURE0+S)}function q(A,S){const B=n.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&B.__version!==A.version){j(B,A,S);return}t.bindTexture(i.TEXTURE_3D,B.__webglTexture,i.TEXTURE0+S)}function z(A,S){const B=n.get(A);if(A.version>0&&B.__version!==A.version){oe(B,A,S);return}t.bindTexture(i.TEXTURE_CUBE_MAP,B.__webglTexture,i.TEXTURE0+S)}const K={[Ls]:i.REPEAT,[mi]:i.CLAMP_TO_EDGE,[qo]:i.MIRRORED_REPEAT},ae={[rn]:i.NEAREST,[Mu]:i.NEAREST_MIPMAP_NEAREST,[Ws]:i.NEAREST_MIPMAP_LINEAR,[bn]:i.LINEAR,[Xr]:i.LINEAR_MIPMAP_NEAREST,[gi]:i.LINEAR_MIPMAP_LINEAR},ge={[wu]:i.NEVER,[Lu]:i.ALWAYS,[Tu]:i.LESS,[Xc]:i.LEQUAL,[Au]:i.EQUAL,[Pu]:i.GEQUAL,[Cu]:i.GREATER,[Ru]:i.NOTEQUAL};function Oe(A,S){if(S.type===wn&&e.has("OES_texture_float_linear")===!1&&(S.magFilter===bn||S.magFilter===Xr||S.magFilter===Ws||S.magFilter===gi||S.minFilter===bn||S.minFilter===Xr||S.minFilter===Ws||S.minFilter===gi)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(A,i.TEXTURE_WRAP_S,K[S.wrapS]),i.texParameteri(A,i.TEXTURE_WRAP_T,K[S.wrapT]),(A===i.TEXTURE_3D||A===i.TEXTURE_2D_ARRAY)&&i.texParameteri(A,i.TEXTURE_WRAP_R,K[S.wrapR]),i.texParameteri(A,i.TEXTURE_MAG_FILTER,ae[S.magFilter]),i.texParameteri(A,i.TEXTURE_MIN_FILTER,ae[S.minFilter]),S.compareFunction&&(i.texParameteri(A,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(A,i.TEXTURE_COMPARE_FUNC,ge[S.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===rn||S.minFilter!==Ws&&S.minFilter!==gi||S.type===wn&&e.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||n.get(S).__currentAnisotropy){const B=e.get("EXT_texture_filter_anisotropic");i.texParameterf(A,B.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,s.getMaxAnisotropy())),n.get(S).__currentAnisotropy=S.anisotropy}}}function qe(A,S){let B=!1;A.__webglInit===void 0&&(A.__webglInit=!0,S.addEventListener("dispose",P));const V=S.source;let te=d.get(V);te===void 0&&(te={},d.set(V,te));const Y=N(S);if(Y!==A.__cacheKey){te[Y]===void 0&&(te[Y]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,B=!0),te[Y].usedTimes++;const we=te[A.__cacheKey];we!==void 0&&(te[A.__cacheKey].usedTimes--,we.usedTimes===0&&M(S)),A.__cacheKey=Y,A.__webglTexture=te[Y].texture}return B}function Je(A,S,B){return Math.floor(Math.floor(A/B)/S)}function Ze(A,S,B,V){const Y=A.updateRanges;if(Y.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,S.width,S.height,B,V,S.data);else{Y.sort((ce,_e)=>ce.start-_e.start);let we=0;for(let ce=1;ce<Y.length;ce++){const _e=Y[we],Ne=Y[ce],Re=_e.start+_e.count,xe=Je(Ne.start,S.width,4),Xe=Je(_e.start,S.width,4);Ne.start<=Re+1&&xe===Xe&&Je(Ne.start+Ne.count-1,S.width,4)===xe?_e.count=Math.max(_e.count,Ne.start+Ne.count-_e.start):(++we,Y[we]=Ne)}Y.length=we+1;const de=i.getParameter(i.UNPACK_ROW_LENGTH),Te=i.getParameter(i.UNPACK_SKIP_PIXELS),Ae=i.getParameter(i.UNPACK_SKIP_ROWS);i.pixelStorei(i.UNPACK_ROW_LENGTH,S.width);for(let ce=0,_e=Y.length;ce<_e;ce++){const Ne=Y[ce],Re=Math.floor(Ne.start/4),xe=Math.ceil(Ne.count/4),Xe=Re%S.width,F=Math.floor(Re/S.width),ie=xe,ue=1;i.pixelStorei(i.UNPACK_SKIP_PIXELS,Xe),i.pixelStorei(i.UNPACK_SKIP_ROWS,F),t.texSubImage2D(i.TEXTURE_2D,0,Xe,F,ie,ue,B,V,S.data)}A.clearUpdateRanges(),i.pixelStorei(i.UNPACK_ROW_LENGTH,de),i.pixelStorei(i.UNPACK_SKIP_PIXELS,Te),i.pixelStorei(i.UNPACK_SKIP_ROWS,Ae)}}function j(A,S,B){let V=i.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(V=i.TEXTURE_2D_ARRAY),S.isData3DTexture&&(V=i.TEXTURE_3D);const te=qe(A,S),Y=S.source;t.bindTexture(V,A.__webglTexture,i.TEXTURE0+B);const we=n.get(Y);if(Y.version!==we.__version||te===!0){t.activeTexture(i.TEXTURE0+B);const de=ht.getPrimaries(ht.workingColorSpace),Te=S.colorSpace===xn?null:ht.getPrimaries(S.colorSpace),Ae=S.colorSpace===xn||de===Te?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,S.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,S.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ae);let ce=x(S.image,!1,s.maxTextureSize);ce=me(S,ce);const _e=r.convert(S.format,S.colorSpace),Ne=r.convert(S.type);let Re=E(S.internalFormat,_e,Ne,S.colorSpace,S.isVideoTexture);Oe(V,S);let xe;const Xe=S.mipmaps,F=S.isVideoTexture!==!0,ie=we.__version===void 0||te===!0,ue=Y.dataReady,Me=C(S,ce);if(S.isDepthTexture)Re=v(S.format===Ns,S.type),ie&&(F?t.texStorage2D(i.TEXTURE_2D,1,Re,ce.width,ce.height):t.texImage2D(i.TEXTURE_2D,0,Re,ce.width,ce.height,0,_e,Ne,null));else if(S.isDataTexture)if(Xe.length>0){F&&ie&&t.texStorage2D(i.TEXTURE_2D,Me,Re,Xe[0].width,Xe[0].height);for(let le=0,ne=Xe.length;le<ne;le++)xe=Xe[le],F?ue&&t.texSubImage2D(i.TEXTURE_2D,le,0,0,xe.width,xe.height,_e,Ne,xe.data):t.texImage2D(i.TEXTURE_2D,le,Re,xe.width,xe.height,0,_e,Ne,xe.data);S.generateMipmaps=!1}else F?(ie&&t.texStorage2D(i.TEXTURE_2D,Me,Re,ce.width,ce.height),ue&&Ze(S,ce,_e,Ne)):t.texImage2D(i.TEXTURE_2D,0,Re,ce.width,ce.height,0,_e,Ne,ce.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){F&&ie&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Me,Re,Xe[0].width,Xe[0].height,ce.depth);for(let le=0,ne=Xe.length;le<ne;le++)if(xe=Xe[le],S.format!==vn)if(_e!==null)if(F){if(ue)if(S.layerUpdates.size>0){const Le=Zl(xe.width,xe.height,S.format,S.type);for(const Ye of S.layerUpdates){const yt=xe.data.subarray(Ye*Le/xe.data.BYTES_PER_ELEMENT,(Ye+1)*Le/xe.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,le,0,0,Ye,xe.width,xe.height,1,_e,yt)}S.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,le,0,0,0,xe.width,xe.height,ce.depth,_e,xe.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,le,Re,xe.width,xe.height,ce.depth,0,xe.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else F?ue&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,le,0,0,0,xe.width,xe.height,ce.depth,_e,Ne,xe.data):t.texImage3D(i.TEXTURE_2D_ARRAY,le,Re,xe.width,xe.height,ce.depth,0,_e,Ne,xe.data)}else{F&&ie&&t.texStorage2D(i.TEXTURE_2D,Me,Re,Xe[0].width,Xe[0].height);for(let le=0,ne=Xe.length;le<ne;le++)xe=Xe[le],S.format!==vn?_e!==null?F?ue&&t.compressedTexSubImage2D(i.TEXTURE_2D,le,0,0,xe.width,xe.height,_e,xe.data):t.compressedTexImage2D(i.TEXTURE_2D,le,Re,xe.width,xe.height,0,xe.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):F?ue&&t.texSubImage2D(i.TEXTURE_2D,le,0,0,xe.width,xe.height,_e,Ne,xe.data):t.texImage2D(i.TEXTURE_2D,le,Re,xe.width,xe.height,0,_e,Ne,xe.data)}else if(S.isDataArrayTexture)if(F){if(ie&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Me,Re,ce.width,ce.height,ce.depth),ue)if(S.layerUpdates.size>0){const le=Zl(ce.width,ce.height,S.format,S.type);for(const ne of S.layerUpdates){const Le=ce.data.subarray(ne*le/ce.data.BYTES_PER_ELEMENT,(ne+1)*le/ce.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,ne,ce.width,ce.height,1,_e,Ne,Le)}S.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,ce.width,ce.height,ce.depth,_e,Ne,ce.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,Re,ce.width,ce.height,ce.depth,0,_e,Ne,ce.data);else if(S.isData3DTexture)F?(ie&&t.texStorage3D(i.TEXTURE_3D,Me,Re,ce.width,ce.height,ce.depth),ue&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,ce.width,ce.height,ce.depth,_e,Ne,ce.data)):t.texImage3D(i.TEXTURE_3D,0,Re,ce.width,ce.height,ce.depth,0,_e,Ne,ce.data);else if(S.isFramebufferTexture){if(ie)if(F)t.texStorage2D(i.TEXTURE_2D,Me,Re,ce.width,ce.height);else{let le=ce.width,ne=ce.height;for(let Le=0;Le<Me;Le++)t.texImage2D(i.TEXTURE_2D,Le,Re,le,ne,0,_e,Ne,null),le>>=1,ne>>=1}}else if(Xe.length>0){if(F&&ie){const le=ve(Xe[0]);t.texStorage2D(i.TEXTURE_2D,Me,Re,le.width,le.height)}for(let le=0,ne=Xe.length;le<ne;le++)xe=Xe[le],F?ue&&t.texSubImage2D(i.TEXTURE_2D,le,0,0,_e,Ne,xe):t.texImage2D(i.TEXTURE_2D,le,Re,_e,Ne,xe);S.generateMipmaps=!1}else if(F){if(ie){const le=ve(ce);t.texStorage2D(i.TEXTURE_2D,Me,Re,le.width,le.height)}ue&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,_e,Ne,ce)}else t.texImage2D(i.TEXTURE_2D,0,Re,_e,Ne,ce);m(S)&&u(V),we.__version=Y.version,S.onUpdate&&S.onUpdate(S)}A.__version=S.version}function oe(A,S,B){if(S.image.length!==6)return;const V=qe(A,S),te=S.source;t.bindTexture(i.TEXTURE_CUBE_MAP,A.__webglTexture,i.TEXTURE0+B);const Y=n.get(te);if(te.version!==Y.__version||V===!0){t.activeTexture(i.TEXTURE0+B);const we=ht.getPrimaries(ht.workingColorSpace),de=S.colorSpace===xn?null:ht.getPrimaries(S.colorSpace),Te=S.colorSpace===xn||we===de?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,S.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,S.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Te);const Ae=S.isCompressedTexture||S.image[0].isCompressedTexture,ce=S.image[0]&&S.image[0].isDataTexture,_e=[];for(let ne=0;ne<6;ne++)!Ae&&!ce?_e[ne]=x(S.image[ne],!0,s.maxCubemapSize):_e[ne]=ce?S.image[ne].image:S.image[ne],_e[ne]=me(S,_e[ne]);const Ne=_e[0],Re=r.convert(S.format,S.colorSpace),xe=r.convert(S.type),Xe=E(S.internalFormat,Re,xe,S.colorSpace),F=S.isVideoTexture!==!0,ie=Y.__version===void 0||V===!0,ue=te.dataReady;let Me=C(S,Ne);Oe(i.TEXTURE_CUBE_MAP,S);let le;if(Ae){F&&ie&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Me,Xe,Ne.width,Ne.height);for(let ne=0;ne<6;ne++){le=_e[ne].mipmaps;for(let Le=0;Le<le.length;Le++){const Ye=le[Le];S.format!==vn?Re!==null?F?ue&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Le,0,0,Ye.width,Ye.height,Re,Ye.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Le,Xe,Ye.width,Ye.height,0,Ye.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):F?ue&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Le,0,0,Ye.width,Ye.height,Re,xe,Ye.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Le,Xe,Ye.width,Ye.height,0,Re,xe,Ye.data)}}}else{if(le=S.mipmaps,F&&ie){le.length>0&&Me++;const ne=ve(_e[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Me,Xe,ne.width,ne.height)}for(let ne=0;ne<6;ne++)if(ce){F?ue&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,0,0,_e[ne].width,_e[ne].height,Re,xe,_e[ne].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,Xe,_e[ne].width,_e[ne].height,0,Re,xe,_e[ne].data);for(let Le=0;Le<le.length;Le++){const yt=le[Le].image[ne].image;F?ue&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Le+1,0,0,yt.width,yt.height,Re,xe,yt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Le+1,Xe,yt.width,yt.height,0,Re,xe,yt.data)}}else{F?ue&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,0,0,Re,xe,_e[ne]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,Xe,Re,xe,_e[ne]);for(let Le=0;Le<le.length;Le++){const Ye=le[Le];F?ue&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Le+1,0,0,Re,xe,Ye.image[ne]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Le+1,Xe,Re,xe,Ye.image[ne])}}}m(S)&&u(i.TEXTURE_CUBE_MAP),Y.__version=te.version,S.onUpdate&&S.onUpdate(S)}A.__version=S.version}function Ee(A,S,B,V,te,Y){const we=r.convert(B.format,B.colorSpace),de=r.convert(B.type),Te=E(B.internalFormat,we,de,B.colorSpace),Ae=n.get(S),ce=n.get(B);if(ce.__renderTarget=S,!Ae.__hasExternalTextures){const _e=Math.max(1,S.width>>Y),Ne=Math.max(1,S.height>>Y);te===i.TEXTURE_3D||te===i.TEXTURE_2D_ARRAY?t.texImage3D(te,Y,Te,_e,Ne,S.depth,0,we,de,null):t.texImage2D(te,Y,Te,_e,Ne,0,we,de,null)}t.bindFramebuffer(i.FRAMEBUFFER,A),X(S)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,V,te,ce.__webglTexture,0,Z(S)):(te===i.TEXTURE_2D||te>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&te<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,V,te,ce.__webglTexture,Y),t.bindFramebuffer(i.FRAMEBUFFER,null)}function Ie(A,S,B){if(i.bindRenderbuffer(i.RENDERBUFFER,A),S.depthBuffer){const V=S.depthTexture,te=V&&V.isDepthTexture?V.type:null,Y=v(S.stencilBuffer,te),we=S.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,de=Z(S);X(S)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,de,Y,S.width,S.height):B?i.renderbufferStorageMultisample(i.RENDERBUFFER,de,Y,S.width,S.height):i.renderbufferStorage(i.RENDERBUFFER,Y,S.width,S.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,we,i.RENDERBUFFER,A)}else{const V=S.textures;for(let te=0;te<V.length;te++){const Y=V[te],we=r.convert(Y.format,Y.colorSpace),de=r.convert(Y.type),Te=E(Y.internalFormat,we,de,Y.colorSpace),Ae=Z(S);B&&X(S)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Ae,Te,S.width,S.height):X(S)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Ae,Te,S.width,S.height):i.renderbufferStorage(i.RENDERBUFFER,Te,S.width,S.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function be(A,S){if(S&&S.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,A),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const V=n.get(S.depthTexture);V.__renderTarget=S,(!V.__webglTexture||S.depthTexture.image.width!==S.width||S.depthTexture.image.height!==S.height)&&(S.depthTexture.image.width=S.width,S.depthTexture.image.height=S.height,S.depthTexture.needsUpdate=!0),O(S.depthTexture,0);const te=V.__webglTexture,Y=Z(S);if(S.depthTexture.format===Us)X(S)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,te,0,Y):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,te,0);else if(S.depthTexture.format===Ns)X(S)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,te,0,Y):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,te,0);else throw new Error("Unknown depthTexture format")}function je(A){const S=n.get(A),B=A.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==A.depthTexture){const V=A.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),V){const te=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,V.removeEventListener("dispose",te)};V.addEventListener("dispose",te),S.__depthDisposeCallback=te}S.__boundDepthTexture=V}if(A.depthTexture&&!S.__autoAllocateDepthBuffer){if(B)throw new Error("target.depthTexture not supported in Cube render targets");const V=A.texture.mipmaps;V&&V.length>0?be(S.__webglFramebuffer[0],A):be(S.__webglFramebuffer,A)}else if(B){S.__webglDepthbuffer=[];for(let V=0;V<6;V++)if(t.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer[V]),S.__webglDepthbuffer[V]===void 0)S.__webglDepthbuffer[V]=i.createRenderbuffer(),Ie(S.__webglDepthbuffer[V],A,!1);else{const te=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Y=S.__webglDepthbuffer[V];i.bindRenderbuffer(i.RENDERBUFFER,Y),i.framebufferRenderbuffer(i.FRAMEBUFFER,te,i.RENDERBUFFER,Y)}}else{const V=A.texture.mipmaps;if(V&&V.length>0?t.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=i.createRenderbuffer(),Ie(S.__webglDepthbuffer,A,!1);else{const te=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Y=S.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,Y),i.framebufferRenderbuffer(i.FRAMEBUFFER,te,i.RENDERBUFFER,Y)}}t.bindFramebuffer(i.FRAMEBUFFER,null)}function ut(A,S,B){const V=n.get(A);S!==void 0&&Ee(V.__webglFramebuffer,A,A.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),B!==void 0&&je(A)}function U(A){const S=A.texture,B=n.get(A),V=n.get(S);A.addEventListener("dispose",L);const te=A.textures,Y=A.isWebGLCubeRenderTarget===!0,we=te.length>1;if(we||(V.__webglTexture===void 0&&(V.__webglTexture=i.createTexture()),V.__version=S.version,o.memory.textures++),Y){B.__webglFramebuffer=[];for(let de=0;de<6;de++)if(S.mipmaps&&S.mipmaps.length>0){B.__webglFramebuffer[de]=[];for(let Te=0;Te<S.mipmaps.length;Te++)B.__webglFramebuffer[de][Te]=i.createFramebuffer()}else B.__webglFramebuffer[de]=i.createFramebuffer()}else{if(S.mipmaps&&S.mipmaps.length>0){B.__webglFramebuffer=[];for(let de=0;de<S.mipmaps.length;de++)B.__webglFramebuffer[de]=i.createFramebuffer()}else B.__webglFramebuffer=i.createFramebuffer();if(we)for(let de=0,Te=te.length;de<Te;de++){const Ae=n.get(te[de]);Ae.__webglTexture===void 0&&(Ae.__webglTexture=i.createTexture(),o.memory.textures++)}if(A.samples>0&&X(A)===!1){B.__webglMultisampledFramebuffer=i.createFramebuffer(),B.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,B.__webglMultisampledFramebuffer);for(let de=0;de<te.length;de++){const Te=te[de];B.__webglColorRenderbuffer[de]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,B.__webglColorRenderbuffer[de]);const Ae=r.convert(Te.format,Te.colorSpace),ce=r.convert(Te.type),_e=E(Te.internalFormat,Ae,ce,Te.colorSpace,A.isXRRenderTarget===!0),Ne=Z(A);i.renderbufferStorageMultisample(i.RENDERBUFFER,Ne,_e,A.width,A.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+de,i.RENDERBUFFER,B.__webglColorRenderbuffer[de])}i.bindRenderbuffer(i.RENDERBUFFER,null),A.depthBuffer&&(B.__webglDepthRenderbuffer=i.createRenderbuffer(),Ie(B.__webglDepthRenderbuffer,A,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(Y){t.bindTexture(i.TEXTURE_CUBE_MAP,V.__webglTexture),Oe(i.TEXTURE_CUBE_MAP,S);for(let de=0;de<6;de++)if(S.mipmaps&&S.mipmaps.length>0)for(let Te=0;Te<S.mipmaps.length;Te++)Ee(B.__webglFramebuffer[de][Te],A,S,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+de,Te);else Ee(B.__webglFramebuffer[de],A,S,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+de,0);m(S)&&u(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(we){for(let de=0,Te=te.length;de<Te;de++){const Ae=te[de],ce=n.get(Ae);let _e=i.TEXTURE_2D;(A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(_e=A.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(_e,ce.__webglTexture),Oe(_e,Ae),Ee(B.__webglFramebuffer,A,Ae,i.COLOR_ATTACHMENT0+de,_e,0),m(Ae)&&u(_e)}t.unbindTexture()}else{let de=i.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(de=A.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(de,V.__webglTexture),Oe(de,S),S.mipmaps&&S.mipmaps.length>0)for(let Te=0;Te<S.mipmaps.length;Te++)Ee(B.__webglFramebuffer[Te],A,S,i.COLOR_ATTACHMENT0,de,Te);else Ee(B.__webglFramebuffer,A,S,i.COLOR_ATTACHMENT0,de,0);m(S)&&u(de),t.unbindTexture()}A.depthBuffer&&je(A)}function re(A){const S=A.textures;for(let B=0,V=S.length;B<V;B++){const te=S[B];if(m(te)){const Y=g(A),we=n.get(te).__webglTexture;t.bindTexture(Y,we),u(Y),t.unbindTexture()}}}const se=[],ee=[];function Q(A){if(A.samples>0){if(X(A)===!1){const S=A.textures,B=A.width,V=A.height;let te=i.COLOR_BUFFER_BIT;const Y=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,we=n.get(A),de=S.length>1;if(de)for(let Ae=0;Ae<S.length;Ae++)t.bindFramebuffer(i.FRAMEBUFFER,we.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ae,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,we.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ae,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,we.__webglMultisampledFramebuffer);const Te=A.texture.mipmaps;Te&&Te.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,we.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,we.__webglFramebuffer);for(let Ae=0;Ae<S.length;Ae++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(te|=i.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(te|=i.STENCIL_BUFFER_BIT)),de){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,we.__webglColorRenderbuffer[Ae]);const ce=n.get(S[Ae]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,ce,0)}i.blitFramebuffer(0,0,B,V,0,0,B,V,te,i.NEAREST),c===!0&&(se.length=0,ee.length=0,se.push(i.COLOR_ATTACHMENT0+Ae),A.depthBuffer&&A.resolveDepthBuffer===!1&&(se.push(Y),ee.push(Y),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,ee)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,se))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),de)for(let Ae=0;Ae<S.length;Ae++){t.bindFramebuffer(i.FRAMEBUFFER,we.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ae,i.RENDERBUFFER,we.__webglColorRenderbuffer[Ae]);const ce=n.get(S[Ae]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,we.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ae,i.TEXTURE_2D,ce,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,we.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.resolveDepthBuffer===!1&&c){const S=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[S])}}}function Z(A){return Math.min(s.maxSamples,A.samples)}function X(A){const S=n.get(A);return A.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function W(A){const S=o.render.frame;h.get(A)!==S&&(h.set(A,S),A.update())}function me(A,S){const B=A.colorSpace,V=A.format,te=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||B!==ss&&B!==xn&&(ht.getTransfer(B)===gt?(V!==vn||te!==An)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",B)),S}function ve(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(l.width=A.naturalWidth||A.width,l.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(l.width=A.displayWidth,l.height=A.displayHeight):(l.width=A.width,l.height=A.height),l}this.allocateTextureUnit=D,this.resetTextureUnits=R,this.setTexture2D=O,this.setTexture2DArray=G,this.setTexture3D=q,this.setTextureCube=z,this.rebindTextures=ut,this.setupRenderTarget=U,this.updateRenderTargetMipmap=re,this.updateMultisampleRenderTarget=Q,this.setupDepthRenderbuffer=je,this.setupFrameBufferTexture=Ee,this.useMultisampledRTT=X}function Lg(i,e){function t(n,s=xn){let r;const o=ht.getTransfer(s);if(n===An)return i.UNSIGNED_BYTE;if(n===Na)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Fa)return i.UNSIGNED_SHORT_5_5_5_1;if(n===zc)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===kc)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Oc)return i.BYTE;if(n===Bc)return i.SHORT;if(n===Ds)return i.UNSIGNED_SHORT;if(n===Ua)return i.INT;if(n===Mi)return i.UNSIGNED_INT;if(n===wn)return i.FLOAT;if(n===ks)return i.HALF_FLOAT;if(n===Hc)return i.ALPHA;if(n===Gc)return i.RGB;if(n===vn)return i.RGBA;if(n===Us)return i.DEPTH_COMPONENT;if(n===Ns)return i.DEPTH_STENCIL;if(n===Oa)return i.RED;if(n===Ba)return i.RED_INTEGER;if(n===Vc)return i.RG;if(n===za)return i.RG_INTEGER;if(n===ka)return i.RGBA_INTEGER;if(n===Er||n===br||n===wr||n===Tr)if(o===gt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Er)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===br)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===wr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Tr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Er)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===br)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===wr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Tr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Yo||n===$o||n===Jo||n===Zo)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Yo)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===$o)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Jo)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Zo)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Ko||n===jo||n===Qo)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Ko||n===jo)return o===gt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Qo)return o===gt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===ea||n===ta||n===na||n===ia||n===sa||n===ra||n===oa||n===aa||n===la||n===ca||n===ha||n===ua||n===fa||n===da)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===ea)return o===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===ta)return o===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===na)return o===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===ia)return o===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===sa)return o===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===ra)return o===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===oa)return o===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===aa)return o===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===la)return o===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===ca)return o===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===ha)return o===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===ua)return o===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===fa)return o===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===da)return o===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===pa||n===ma||n===ga)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===pa)return o===gt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===ma)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===ga)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===_a||n===xa||n===va||n===ya)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===_a)return r.COMPRESSED_RED_RGTC1_EXT;if(n===xa)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===va)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===ya)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Is?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}const Dg=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Ig=`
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

}`;class Ug{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){const n=new oh(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new Qn({vertexShader:Dg,fragmentShader:Ig,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new De(new nn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Ng extends ls{constructor(e,t){super();const n=this;let s=null,r=1,o=null,a="local-floor",c=1,l=null,h=null,f=null,d=null,p=null,_=null;const x=typeof XRWebGLBinding<"u",m=new Ug,u={},g=t.getContextAttributes();let E=null,v=null;const C=[],P=[],L=new fe;let w=null;const M=new Jt;M.viewport=new xt;const y=new Jt;y.viewport=new xt;const T=[M,y],R=new nd;let D=null,N=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(j){let oe=C[j];return oe===void 0&&(oe=new mo,C[j]=oe),oe.getTargetRaySpace()},this.getControllerGrip=function(j){let oe=C[j];return oe===void 0&&(oe=new mo,C[j]=oe),oe.getGripSpace()},this.getHand=function(j){let oe=C[j];return oe===void 0&&(oe=new mo,C[j]=oe),oe.getHandSpace()};function O(j){const oe=P.indexOf(j.inputSource);if(oe===-1)return;const Ee=C[oe];Ee!==void 0&&(Ee.update(j.inputSource,j.frame,l||o),Ee.dispatchEvent({type:j.type,data:j.inputSource}))}function G(){s.removeEventListener("select",O),s.removeEventListener("selectstart",O),s.removeEventListener("selectend",O),s.removeEventListener("squeeze",O),s.removeEventListener("squeezestart",O),s.removeEventListener("squeezeend",O),s.removeEventListener("end",G),s.removeEventListener("inputsourceschange",q);for(let j=0;j<C.length;j++){const oe=P[j];oe!==null&&(P[j]=null,C[j].disconnect(oe))}D=null,N=null,m.reset();for(const j in u)delete u[j];e.setRenderTarget(E),p=null,d=null,f=null,s=null,v=null,Ze.stop(),n.isPresenting=!1,e.setPixelRatio(w),e.setSize(L.width,L.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(j){r=j,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(j){a=j,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(j){l=j},this.getBaseLayer=function(){return d!==null?d:p},this.getBinding=function(){return f===null&&x&&(f=new XRWebGLBinding(s,t)),f},this.getFrame=function(){return _},this.getSession=function(){return s},this.setSession=async function(j){if(s=j,s!==null){if(E=e.getRenderTarget(),s.addEventListener("select",O),s.addEventListener("selectstart",O),s.addEventListener("selectend",O),s.addEventListener("squeeze",O),s.addEventListener("squeezestart",O),s.addEventListener("squeezeend",O),s.addEventListener("end",G),s.addEventListener("inputsourceschange",q),g.xrCompatible!==!0&&await t.makeXRCompatible(),w=e.getPixelRatio(),e.getSize(L),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let Ee=null,Ie=null,be=null;g.depth&&(be=g.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Ee=g.stencil?Ns:Us,Ie=g.stencil?Is:Mi);const je={colorFormat:t.RGBA8,depthFormat:be,scaleFactor:r};f=this.getBinding(),d=f.createProjectionLayer(je),s.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),v=new Si(d.textureWidth,d.textureHeight,{format:vn,type:An,depthTexture:new rh(d.textureWidth,d.textureHeight,Ie,void 0,void 0,void 0,void 0,void 0,void 0,Ee),stencilBuffer:g.stencil,colorSpace:e.outputColorSpace,samples:g.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{const Ee={antialias:g.antialias,alpha:!0,depth:g.depth,stencil:g.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,t,Ee),s.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),v=new Si(p.framebufferWidth,p.framebufferHeight,{format:vn,type:An,colorSpace:e.outputColorSpace,stencilBuffer:g.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}v.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),Ze.setContext(s),Ze.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function q(j){for(let oe=0;oe<j.removed.length;oe++){const Ee=j.removed[oe],Ie=P.indexOf(Ee);Ie>=0&&(P[Ie]=null,C[Ie].disconnect(Ee))}for(let oe=0;oe<j.added.length;oe++){const Ee=j.added[oe];let Ie=P.indexOf(Ee);if(Ie===-1){for(let je=0;je<C.length;je++)if(je>=P.length){P.push(Ee),Ie=je;break}else if(P[je]===null){P[je]=Ee,Ie=je;break}if(Ie===-1)break}const be=C[Ie];be&&be.connect(Ee)}}const z=new I,K=new I;function ae(j,oe,Ee){z.setFromMatrixPosition(oe.matrixWorld),K.setFromMatrixPosition(Ee.matrixWorld);const Ie=z.distanceTo(K),be=oe.projectionMatrix.elements,je=Ee.projectionMatrix.elements,ut=be[14]/(be[10]-1),U=be[14]/(be[10]+1),re=(be[9]+1)/be[5],se=(be[9]-1)/be[5],ee=(be[8]-1)/be[0],Q=(je[8]+1)/je[0],Z=ut*ee,X=ut*Q,W=Ie/(-ee+Q),me=W*-ee;if(oe.matrixWorld.decompose(j.position,j.quaternion,j.scale),j.translateX(me),j.translateZ(W),j.matrixWorld.compose(j.position,j.quaternion,j.scale),j.matrixWorldInverse.copy(j.matrixWorld).invert(),be[10]===-1)j.projectionMatrix.copy(oe.projectionMatrix),j.projectionMatrixInverse.copy(oe.projectionMatrixInverse);else{const ve=ut+W,A=U+W,S=Z-me,B=X+(Ie-me),V=re*U/A*ve,te=se*U/A*ve;j.projectionMatrix.makePerspective(S,B,V,te,ve,A),j.projectionMatrixInverse.copy(j.projectionMatrix).invert()}}function ge(j,oe){oe===null?j.matrixWorld.copy(j.matrix):j.matrixWorld.multiplyMatrices(oe.matrixWorld,j.matrix),j.matrixWorldInverse.copy(j.matrixWorld).invert()}this.updateCamera=function(j){if(s===null)return;let oe=j.near,Ee=j.far;m.texture!==null&&(m.depthNear>0&&(oe=m.depthNear),m.depthFar>0&&(Ee=m.depthFar)),R.near=y.near=M.near=oe,R.far=y.far=M.far=Ee,(D!==R.near||N!==R.far)&&(s.updateRenderState({depthNear:R.near,depthFar:R.far}),D=R.near,N=R.far),R.layers.mask=j.layers.mask|6,M.layers.mask=R.layers.mask&3,y.layers.mask=R.layers.mask&5;const Ie=j.parent,be=R.cameras;ge(R,Ie);for(let je=0;je<be.length;je++)ge(be[je],Ie);be.length===2?ae(R,M,y):R.projectionMatrix.copy(M.projectionMatrix),Oe(j,R,Ie)};function Oe(j,oe,Ee){Ee===null?j.matrix.copy(oe.matrixWorld):(j.matrix.copy(Ee.matrixWorld),j.matrix.invert(),j.matrix.multiply(oe.matrixWorld)),j.matrix.decompose(j.position,j.quaternion,j.scale),j.updateMatrixWorld(!0),j.projectionMatrix.copy(oe.projectionMatrix),j.projectionMatrixInverse.copy(oe.projectionMatrixInverse),j.isPerspectiveCamera&&(j.fov=Sa*2*Math.atan(1/j.projectionMatrix.elements[5]),j.zoom=1)}this.getCamera=function(){return R},this.getFoveation=function(){if(!(d===null&&p===null))return c},this.setFoveation=function(j){c=j,d!==null&&(d.fixedFoveation=j),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=j)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(R)},this.getCameraTexture=function(j){return u[j]};let qe=null;function Je(j,oe){if(h=oe.getViewerPose(l||o),_=oe,h!==null){const Ee=h.views;p!==null&&(e.setRenderTargetFramebuffer(v,p.framebuffer),e.setRenderTarget(v));let Ie=!1;Ee.length!==R.cameras.length&&(R.cameras.length=0,Ie=!0);for(let U=0;U<Ee.length;U++){const re=Ee[U];let se=null;if(p!==null)se=p.getViewport(re);else{const Q=f.getViewSubImage(d,re);se=Q.viewport,U===0&&(e.setRenderTargetTextures(v,Q.colorTexture,Q.depthStencilTexture),e.setRenderTarget(v))}let ee=T[U];ee===void 0&&(ee=new Jt,ee.layers.enable(U),ee.viewport=new xt,T[U]=ee),ee.matrix.fromArray(re.transform.matrix),ee.matrix.decompose(ee.position,ee.quaternion,ee.scale),ee.projectionMatrix.fromArray(re.projectionMatrix),ee.projectionMatrixInverse.copy(ee.projectionMatrix).invert(),ee.viewport.set(se.x,se.y,se.width,se.height),U===0&&(R.matrix.copy(ee.matrix),R.matrix.decompose(R.position,R.quaternion,R.scale)),Ie===!0&&R.cameras.push(ee)}const be=s.enabledFeatures;if(be&&be.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&x){f=n.getBinding();const U=f.getDepthInformation(Ee[0]);U&&U.isValid&&U.texture&&m.init(U,s.renderState)}if(be&&be.includes("camera-access")&&x){e.state.unbindTexture(),f=n.getBinding();for(let U=0;U<Ee.length;U++){const re=Ee[U].camera;if(re){let se=u[re];se||(se=new oh,u[re]=se);const ee=f.getCameraImage(re);se.sourceTexture=ee}}}}for(let Ee=0;Ee<C.length;Ee++){const Ie=P[Ee],be=C[Ee];Ie!==null&&be!==void 0&&be.update(Ie,oe,l||o)}qe&&qe(j,oe),oe.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:oe}),_=null}const Ze=new gh;Ze.setAnimationLoop(Je),this.setAnimationLoop=function(j){qe=j},this.dispose=function(){}}}const ci=new Wt,Fg=new lt;function Og(i,e){function t(m,u){m.matrixAutoUpdate===!0&&m.updateMatrix(),u.value.copy(m.matrix)}function n(m,u){u.color.getRGB(m.fogColor.value,jc(i)),u.isFog?(m.fogNear.value=u.near,m.fogFar.value=u.far):u.isFogExp2&&(m.fogDensity.value=u.density)}function s(m,u,g,E,v){u.isMeshBasicMaterial||u.isMeshLambertMaterial?r(m,u):u.isMeshToonMaterial?(r(m,u),f(m,u)):u.isMeshPhongMaterial?(r(m,u),h(m,u)):u.isMeshStandardMaterial?(r(m,u),d(m,u),u.isMeshPhysicalMaterial&&p(m,u,v)):u.isMeshMatcapMaterial?(r(m,u),_(m,u)):u.isMeshDepthMaterial?r(m,u):u.isMeshDistanceMaterial?(r(m,u),x(m,u)):u.isMeshNormalMaterial?r(m,u):u.isLineBasicMaterial?(o(m,u),u.isLineDashedMaterial&&a(m,u)):u.isPointsMaterial?c(m,u,g,E):u.isSpriteMaterial?l(m,u):u.isShadowMaterial?(m.color.value.copy(u.color),m.opacity.value=u.opacity):u.isShaderMaterial&&(u.uniformsNeedUpdate=!1)}function r(m,u){m.opacity.value=u.opacity,u.color&&m.diffuse.value.copy(u.color),u.emissive&&m.emissive.value.copy(u.emissive).multiplyScalar(u.emissiveIntensity),u.map&&(m.map.value=u.map,t(u.map,m.mapTransform)),u.alphaMap&&(m.alphaMap.value=u.alphaMap,t(u.alphaMap,m.alphaMapTransform)),u.bumpMap&&(m.bumpMap.value=u.bumpMap,t(u.bumpMap,m.bumpMapTransform),m.bumpScale.value=u.bumpScale,u.side===qt&&(m.bumpScale.value*=-1)),u.normalMap&&(m.normalMap.value=u.normalMap,t(u.normalMap,m.normalMapTransform),m.normalScale.value.copy(u.normalScale),u.side===qt&&m.normalScale.value.negate()),u.displacementMap&&(m.displacementMap.value=u.displacementMap,t(u.displacementMap,m.displacementMapTransform),m.displacementScale.value=u.displacementScale,m.displacementBias.value=u.displacementBias),u.emissiveMap&&(m.emissiveMap.value=u.emissiveMap,t(u.emissiveMap,m.emissiveMapTransform)),u.specularMap&&(m.specularMap.value=u.specularMap,t(u.specularMap,m.specularMapTransform)),u.alphaTest>0&&(m.alphaTest.value=u.alphaTest);const g=e.get(u),E=g.envMap,v=g.envMapRotation;E&&(m.envMap.value=E,ci.copy(v),ci.x*=-1,ci.y*=-1,ci.z*=-1,E.isCubeTexture&&E.isRenderTargetTexture===!1&&(ci.y*=-1,ci.z*=-1),m.envMapRotation.value.setFromMatrix4(Fg.makeRotationFromEuler(ci)),m.flipEnvMap.value=E.isCubeTexture&&E.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=u.reflectivity,m.ior.value=u.ior,m.refractionRatio.value=u.refractionRatio),u.lightMap&&(m.lightMap.value=u.lightMap,m.lightMapIntensity.value=u.lightMapIntensity,t(u.lightMap,m.lightMapTransform)),u.aoMap&&(m.aoMap.value=u.aoMap,m.aoMapIntensity.value=u.aoMapIntensity,t(u.aoMap,m.aoMapTransform))}function o(m,u){m.diffuse.value.copy(u.color),m.opacity.value=u.opacity,u.map&&(m.map.value=u.map,t(u.map,m.mapTransform))}function a(m,u){m.dashSize.value=u.dashSize,m.totalSize.value=u.dashSize+u.gapSize,m.scale.value=u.scale}function c(m,u,g,E){m.diffuse.value.copy(u.color),m.opacity.value=u.opacity,m.size.value=u.size*g,m.scale.value=E*.5,u.map&&(m.map.value=u.map,t(u.map,m.uvTransform)),u.alphaMap&&(m.alphaMap.value=u.alphaMap,t(u.alphaMap,m.alphaMapTransform)),u.alphaTest>0&&(m.alphaTest.value=u.alphaTest)}function l(m,u){m.diffuse.value.copy(u.color),m.opacity.value=u.opacity,m.rotation.value=u.rotation,u.map&&(m.map.value=u.map,t(u.map,m.mapTransform)),u.alphaMap&&(m.alphaMap.value=u.alphaMap,t(u.alphaMap,m.alphaMapTransform)),u.alphaTest>0&&(m.alphaTest.value=u.alphaTest)}function h(m,u){m.specular.value.copy(u.specular),m.shininess.value=Math.max(u.shininess,1e-4)}function f(m,u){u.gradientMap&&(m.gradientMap.value=u.gradientMap)}function d(m,u){m.metalness.value=u.metalness,u.metalnessMap&&(m.metalnessMap.value=u.metalnessMap,t(u.metalnessMap,m.metalnessMapTransform)),m.roughness.value=u.roughness,u.roughnessMap&&(m.roughnessMap.value=u.roughnessMap,t(u.roughnessMap,m.roughnessMapTransform)),u.envMap&&(m.envMapIntensity.value=u.envMapIntensity)}function p(m,u,g){m.ior.value=u.ior,u.sheen>0&&(m.sheenColor.value.copy(u.sheenColor).multiplyScalar(u.sheen),m.sheenRoughness.value=u.sheenRoughness,u.sheenColorMap&&(m.sheenColorMap.value=u.sheenColorMap,t(u.sheenColorMap,m.sheenColorMapTransform)),u.sheenRoughnessMap&&(m.sheenRoughnessMap.value=u.sheenRoughnessMap,t(u.sheenRoughnessMap,m.sheenRoughnessMapTransform))),u.clearcoat>0&&(m.clearcoat.value=u.clearcoat,m.clearcoatRoughness.value=u.clearcoatRoughness,u.clearcoatMap&&(m.clearcoatMap.value=u.clearcoatMap,t(u.clearcoatMap,m.clearcoatMapTransform)),u.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=u.clearcoatRoughnessMap,t(u.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),u.clearcoatNormalMap&&(m.clearcoatNormalMap.value=u.clearcoatNormalMap,t(u.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(u.clearcoatNormalScale),u.side===qt&&m.clearcoatNormalScale.value.negate())),u.dispersion>0&&(m.dispersion.value=u.dispersion),u.iridescence>0&&(m.iridescence.value=u.iridescence,m.iridescenceIOR.value=u.iridescenceIOR,m.iridescenceThicknessMinimum.value=u.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=u.iridescenceThicknessRange[1],u.iridescenceMap&&(m.iridescenceMap.value=u.iridescenceMap,t(u.iridescenceMap,m.iridescenceMapTransform)),u.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=u.iridescenceThicknessMap,t(u.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),u.transmission>0&&(m.transmission.value=u.transmission,m.transmissionSamplerMap.value=g.texture,m.transmissionSamplerSize.value.set(g.width,g.height),u.transmissionMap&&(m.transmissionMap.value=u.transmissionMap,t(u.transmissionMap,m.transmissionMapTransform)),m.thickness.value=u.thickness,u.thicknessMap&&(m.thicknessMap.value=u.thicknessMap,t(u.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=u.attenuationDistance,m.attenuationColor.value.copy(u.attenuationColor)),u.anisotropy>0&&(m.anisotropyVector.value.set(u.anisotropy*Math.cos(u.anisotropyRotation),u.anisotropy*Math.sin(u.anisotropyRotation)),u.anisotropyMap&&(m.anisotropyMap.value=u.anisotropyMap,t(u.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=u.specularIntensity,m.specularColor.value.copy(u.specularColor),u.specularColorMap&&(m.specularColorMap.value=u.specularColorMap,t(u.specularColorMap,m.specularColorMapTransform)),u.specularIntensityMap&&(m.specularIntensityMap.value=u.specularIntensityMap,t(u.specularIntensityMap,m.specularIntensityMapTransform))}function _(m,u){u.matcap&&(m.matcap.value=u.matcap)}function x(m,u){const g=e.get(u).light;m.referencePosition.value.setFromMatrixPosition(g.matrixWorld),m.nearDistance.value=g.shadow.camera.near,m.farDistance.value=g.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Bg(i,e,t,n){let s={},r={},o=[];const a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(g,E){const v=E.program;n.uniformBlockBinding(g,v)}function l(g,E){let v=s[g.id];v===void 0&&(_(g),v=h(g),s[g.id]=v,g.addEventListener("dispose",m));const C=E.program;n.updateUBOMapping(g,C);const P=e.render.frame;r[g.id]!==P&&(d(g),r[g.id]=P)}function h(g){const E=f();g.__bindingPointIndex=E;const v=i.createBuffer(),C=g.__size,P=g.usage;return i.bindBuffer(i.UNIFORM_BUFFER,v),i.bufferData(i.UNIFORM_BUFFER,C,P),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,E,v),v}function f(){for(let g=0;g<a;g++)if(o.indexOf(g)===-1)return o.push(g),g;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(g){const E=s[g.id],v=g.uniforms,C=g.__cache;i.bindBuffer(i.UNIFORM_BUFFER,E);for(let P=0,L=v.length;P<L;P++){const w=Array.isArray(v[P])?v[P]:[v[P]];for(let M=0,y=w.length;M<y;M++){const T=w[M];if(p(T,P,M,C)===!0){const R=T.__offset,D=Array.isArray(T.value)?T.value:[T.value];let N=0;for(let O=0;O<D.length;O++){const G=D[O],q=x(G);typeof G=="number"||typeof G=="boolean"?(T.__data[0]=G,i.bufferSubData(i.UNIFORM_BUFFER,R+N,T.__data)):G.isMatrix3?(T.__data[0]=G.elements[0],T.__data[1]=G.elements[1],T.__data[2]=G.elements[2],T.__data[3]=0,T.__data[4]=G.elements[3],T.__data[5]=G.elements[4],T.__data[6]=G.elements[5],T.__data[7]=0,T.__data[8]=G.elements[6],T.__data[9]=G.elements[7],T.__data[10]=G.elements[8],T.__data[11]=0):(G.toArray(T.__data,N),N+=q.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,R,T.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function p(g,E,v,C){const P=g.value,L=E+"_"+v;if(C[L]===void 0)return typeof P=="number"||typeof P=="boolean"?C[L]=P:C[L]=P.clone(),!0;{const w=C[L];if(typeof P=="number"||typeof P=="boolean"){if(w!==P)return C[L]=P,!0}else if(w.equals(P)===!1)return w.copy(P),!0}return!1}function _(g){const E=g.uniforms;let v=0;const C=16;for(let L=0,w=E.length;L<w;L++){const M=Array.isArray(E[L])?E[L]:[E[L]];for(let y=0,T=M.length;y<T;y++){const R=M[y],D=Array.isArray(R.value)?R.value:[R.value];for(let N=0,O=D.length;N<O;N++){const G=D[N],q=x(G),z=v%C,K=z%q.boundary,ae=z+K;v+=K,ae!==0&&C-ae<q.storage&&(v+=C-ae),R.__data=new Float32Array(q.storage/Float32Array.BYTES_PER_ELEMENT),R.__offset=v,v+=q.storage}}}const P=v%C;return P>0&&(v+=C-P),g.__size=v,g.__cache={},this}function x(g){const E={boundary:0,storage:0};return typeof g=="number"||typeof g=="boolean"?(E.boundary=4,E.storage=4):g.isVector2?(E.boundary=8,E.storage=8):g.isVector3||g.isColor?(E.boundary=16,E.storage=12):g.isVector4?(E.boundary=16,E.storage=16):g.isMatrix3?(E.boundary=48,E.storage=48):g.isMatrix4?(E.boundary=64,E.storage=64):g.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",g),E}function m(g){const E=g.target;E.removeEventListener("dispose",m);const v=o.indexOf(E.__bindingPointIndex);o.splice(v,1),i.deleteBuffer(s[E.id]),delete s[E.id],delete r[E.id]}function u(){for(const g in s)i.deleteBuffer(s[g]);o=[],s={},r={}}return{bind:c,update:l,dispose:u}}class zg{constructor(e={}){const{canvas:t=Iu(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:d=!1}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=o;const _=new Uint32Array(4),x=new Int32Array(4);let m=null,u=null;const g=[],E=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Kn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const v=this;let C=!1;this._outputColorSpace=en;let P=0,L=0,w=null,M=-1,y=null;const T=new xt,R=new xt;let D=null;const N=new Ue(0);let O=0,G=t.width,q=t.height,z=1,K=null,ae=null;const ge=new xt(0,0,G,q),Oe=new xt(0,0,G,q);let qe=!1;const Je=new Wa;let Ze=!1,j=!1;const oe=new lt,Ee=new I,Ie=new xt,be={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let je=!1;function ut(){return w===null?z:1}let U=n;function re(b,k){return t.getContext(b,k)}try{const b={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:f};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Ia}`),t.addEventListener("webglcontextlost",ue,!1),t.addEventListener("webglcontextrestored",Me,!1),t.addEventListener("webglcontextcreationerror",le,!1),U===null){const k="webgl2";if(U=re(k,b),U===null)throw re(k)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(b){throw console.error("THREE.WebGLRenderer: "+b.message),b}let se,ee,Q,Z,X,W,me,ve,A,S,B,V,te,Y,we,de,Te,Ae,ce,_e,Ne,Re,xe,Xe;function F(){se=new Jm(U),se.init(),Re=new Lg(U,se),ee=new Gm(U,se,e,Re),Q=new Rg(U,se),ee.reversedDepthBuffer&&d&&Q.buffers.depth.setReversed(!0),Z=new jm(U),X=new gg,W=new Pg(U,se,Q,X,ee,Re,Z),me=new Wm(v),ve=new $m(v),A=new sd(U),xe=new km(U,A),S=new Zm(U,A,Z,xe),B=new e0(U,S,A,Z),ce=new Qm(U,ee,W),de=new Vm(X),V=new mg(v,me,ve,se,ee,xe,de),te=new Og(v,X),Y=new xg,we=new bg(se),Ae=new zm(v,me,ve,Q,B,p,c),Te=new Ag(v,B,ee),Xe=new Bg(U,Z,ee,Q),_e=new Hm(U,se,Z),Ne=new Km(U,se,Z),Z.programs=V.programs,v.capabilities=ee,v.extensions=se,v.properties=X,v.renderLists=Y,v.shadowMap=Te,v.state=Q,v.info=Z}F();const ie=new Ng(v,U);this.xr=ie,this.getContext=function(){return U},this.getContextAttributes=function(){return U.getContextAttributes()},this.forceContextLoss=function(){const b=se.get("WEBGL_lose_context");b&&b.loseContext()},this.forceContextRestore=function(){const b=se.get("WEBGL_lose_context");b&&b.restoreContext()},this.getPixelRatio=function(){return z},this.setPixelRatio=function(b){b!==void 0&&(z=b,this.setSize(G,q,!1))},this.getSize=function(b){return b.set(G,q)},this.setSize=function(b,k,$=!0){if(ie.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}G=b,q=k,t.width=Math.floor(b*z),t.height=Math.floor(k*z),$===!0&&(t.style.width=b+"px",t.style.height=k+"px"),this.setViewport(0,0,b,k)},this.getDrawingBufferSize=function(b){return b.set(G*z,q*z).floor()},this.setDrawingBufferSize=function(b,k,$){G=b,q=k,z=$,t.width=Math.floor(b*$),t.height=Math.floor(k*$),this.setViewport(0,0,b,k)},this.getCurrentViewport=function(b){return b.copy(T)},this.getViewport=function(b){return b.copy(ge)},this.setViewport=function(b,k,$,J){b.isVector4?ge.set(b.x,b.y,b.z,b.w):ge.set(b,k,$,J),Q.viewport(T.copy(ge).multiplyScalar(z).round())},this.getScissor=function(b){return b.copy(Oe)},this.setScissor=function(b,k,$,J){b.isVector4?Oe.set(b.x,b.y,b.z,b.w):Oe.set(b,k,$,J),Q.scissor(R.copy(Oe).multiplyScalar(z).round())},this.getScissorTest=function(){return qe},this.setScissorTest=function(b){Q.setScissorTest(qe=b)},this.setOpaqueSort=function(b){K=b},this.setTransparentSort=function(b){ae=b},this.getClearColor=function(b){return b.copy(Ae.getClearColor())},this.setClearColor=function(){Ae.setClearColor(...arguments)},this.getClearAlpha=function(){return Ae.getClearAlpha()},this.setClearAlpha=function(){Ae.setClearAlpha(...arguments)},this.clear=function(b=!0,k=!0,$=!0){let J=0;if(b){let H=!1;if(w!==null){const pe=w.texture.format;H=pe===ka||pe===za||pe===Ba}if(H){const pe=w.texture.type,Se=pe===An||pe===Mi||pe===Ds||pe===Is||pe===Na||pe===Fa,Pe=Ae.getClearColor(),Ce=Ae.getClearAlpha(),ke=Pe.r,Ve=Pe.g,Fe=Pe.b;Se?(_[0]=ke,_[1]=Ve,_[2]=Fe,_[3]=Ce,U.clearBufferuiv(U.COLOR,0,_)):(x[0]=ke,x[1]=Ve,x[2]=Fe,x[3]=Ce,U.clearBufferiv(U.COLOR,0,x))}else J|=U.COLOR_BUFFER_BIT}k&&(J|=U.DEPTH_BUFFER_BIT),$&&(J|=U.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),U.clear(J)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",ue,!1),t.removeEventListener("webglcontextrestored",Me,!1),t.removeEventListener("webglcontextcreationerror",le,!1),Ae.dispose(),Y.dispose(),we.dispose(),X.dispose(),me.dispose(),ve.dispose(),B.dispose(),xe.dispose(),Xe.dispose(),V.dispose(),ie.dispose(),ie.removeEventListener("sessionstart",yn),ie.removeEventListener("sessionend",Qa),ni.stop()};function ue(b){b.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),C=!0}function Me(){console.log("THREE.WebGLRenderer: Context Restored."),C=!1;const b=Z.autoReset,k=Te.enabled,$=Te.autoUpdate,J=Te.needsUpdate,H=Te.type;F(),Z.autoReset=b,Te.enabled=k,Te.autoUpdate=$,Te.needsUpdate=J,Te.type=H}function le(b){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",b.statusMessage)}function ne(b){const k=b.target;k.removeEventListener("dispose",ne),Le(k)}function Le(b){Ye(b),X.remove(b)}function Ye(b){const k=X.get(b).programs;k!==void 0&&(k.forEach(function($){V.releaseProgram($)}),b.isShaderMaterial&&V.releaseShaderCache(b))}this.renderBufferDirect=function(b,k,$,J,H,pe){k===null&&(k=be);const Se=H.isMesh&&H.matrixWorld.determinant()<0,Pe=wh(b,k,$,J,H);Q.setMaterial(J,Se);let Ce=$.index,ke=1;if(J.wireframe===!0){if(Ce=S.getWireframeAttribute($),Ce===void 0)return;ke=2}const Ve=$.drawRange,Fe=$.attributes.position;let st=Ve.start*ke,mt=(Ve.start+Ve.count)*ke;pe!==null&&(st=Math.max(st,pe.start*ke),mt=Math.min(mt,(pe.start+pe.count)*ke)),Ce!==null?(st=Math.max(st,0),mt=Math.min(mt,Ce.count)):Fe!=null&&(st=Math.max(st,0),mt=Math.min(mt,Fe.count));const wt=mt-st;if(wt<0||wt===1/0)return;xe.setup(H,J,Pe,$,Ce);let Mt,vt=_e;if(Ce!==null&&(Mt=A.get(Ce),vt=Ne,vt.setIndex(Mt)),H.isMesh)J.wireframe===!0?(Q.setLineWidth(J.wireframeLinewidth*ut()),vt.setMode(U.LINES)):vt.setMode(U.TRIANGLES);else if(H.isLine){let Be=J.linewidth;Be===void 0&&(Be=1),Q.setLineWidth(Be*ut()),H.isLineSegments?vt.setMode(U.LINES):H.isLineLoop?vt.setMode(U.LINE_LOOP):vt.setMode(U.LINE_STRIP)}else H.isPoints?vt.setMode(U.POINTS):H.isSprite&&vt.setMode(U.TRIANGLES);if(H.isBatchedMesh)if(H._multiDrawInstances!==null)Fs("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),vt.renderMultiDrawInstances(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount,H._multiDrawInstances);else if(se.get("WEBGL_multi_draw"))vt.renderMultiDraw(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount);else{const Be=H._multiDrawStarts,St=H._multiDrawCounts,ct=H._multiDrawCount,Zt=Ce?A.get(Ce).bytesPerElement:1,Ti=X.get(J).currentProgram.getUniforms();for(let Kt=0;Kt<ct;Kt++)Ti.setValue(U,"_gl_DrawID",Kt),vt.render(Be[Kt]/Zt,St[Kt])}else if(H.isInstancedMesh)vt.renderInstances(st,wt,H.count);else if($.isInstancedBufferGeometry){const Be=$._maxInstanceCount!==void 0?$._maxInstanceCount:1/0,St=Math.min($.instanceCount,Be);vt.renderInstances(st,wt,St)}else vt.render(st,wt)};function yt(b,k,$){b.transparent===!0&&b.side===Pt&&b.forceSinglePass===!1?(b.side=qt,b.needsUpdate=!0,Vs(b,k,$),b.side=jn,b.needsUpdate=!0,Vs(b,k,$),b.side=Pt):Vs(b,k,$)}this.compile=function(b,k,$=null){$===null&&($=b),u=we.get($),u.init(k),E.push(u),$.traverseVisible(function(H){H.isLight&&H.layers.test(k.layers)&&(u.pushLight(H),H.castShadow&&u.pushShadow(H))}),b!==$&&b.traverseVisible(function(H){H.isLight&&H.layers.test(k.layers)&&(u.pushLight(H),H.castShadow&&u.pushShadow(H))}),u.setupLights();const J=new Set;return b.traverse(function(H){if(!(H.isMesh||H.isPoints||H.isLine||H.isSprite))return;const pe=H.material;if(pe)if(Array.isArray(pe))for(let Se=0;Se<pe.length;Se++){const Pe=pe[Se];yt(Pe,$,H),J.add(Pe)}else yt(pe,$,H),J.add(pe)}),u=E.pop(),J},this.compileAsync=function(b,k,$=null){const J=this.compile(b,k,$);return new Promise(H=>{function pe(){if(J.forEach(function(Se){X.get(Se).currentProgram.isReady()&&J.delete(Se)}),J.size===0){H(b);return}setTimeout(pe,10)}se.get("KHR_parallel_shader_compile")!==null?pe():setTimeout(pe,10)})};let dt=null;function Rn(b){dt&&dt(b)}function yn(){ni.stop()}function Qa(){ni.start()}const ni=new gh;ni.setAnimationLoop(Rn),typeof self<"u"&&ni.setContext(self),this.setAnimationLoop=function(b){dt=b,ie.setAnimationLoop(b),b===null?ni.stop():ni.start()},ie.addEventListener("sessionstart",yn),ie.addEventListener("sessionend",Qa),this.render=function(b,k){if(k!==void 0&&k.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(C===!0)return;if(b.matrixWorldAutoUpdate===!0&&b.updateMatrixWorld(),k.parent===null&&k.matrixWorldAutoUpdate===!0&&k.updateMatrixWorld(),ie.enabled===!0&&ie.isPresenting===!0&&(ie.cameraAutoUpdate===!0&&ie.updateCamera(k),k=ie.getCamera()),b.isScene===!0&&b.onBeforeRender(v,b,k,w),u=we.get(b,E.length),u.init(k),E.push(u),oe.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse),Je.setFromProjectionMatrix(oe,Tn,k.reversedDepth),j=this.localClippingEnabled,Ze=de.init(this.clippingPlanes,j),m=Y.get(b,g.length),m.init(),g.push(m),ie.enabled===!0&&ie.isPresenting===!0){const pe=v.xr.getDepthSensingMesh();pe!==null&&Hr(pe,k,-1/0,v.sortObjects)}Hr(b,k,0,v.sortObjects),m.finish(),v.sortObjects===!0&&m.sort(K,ae),je=ie.enabled===!1||ie.isPresenting===!1||ie.hasDepthSensing()===!1,je&&Ae.addToRenderList(m,b),this.info.render.frame++,Ze===!0&&de.beginShadows();const $=u.state.shadowsArray;Te.render($,b,k),Ze===!0&&de.endShadows(),this.info.autoReset===!0&&this.info.reset();const J=m.opaque,H=m.transmissive;if(u.setupLights(),k.isArrayCamera){const pe=k.cameras;if(H.length>0)for(let Se=0,Pe=pe.length;Se<Pe;Se++){const Ce=pe[Se];tl(J,H,b,Ce)}je&&Ae.render(b);for(let Se=0,Pe=pe.length;Se<Pe;Se++){const Ce=pe[Se];el(m,b,Ce,Ce.viewport)}}else H.length>0&&tl(J,H,b,k),je&&Ae.render(b),el(m,b,k);w!==null&&L===0&&(W.updateMultisampleRenderTarget(w),W.updateRenderTargetMipmap(w)),b.isScene===!0&&b.onAfterRender(v,b,k),xe.resetDefaultState(),M=-1,y=null,E.pop(),E.length>0?(u=E[E.length-1],Ze===!0&&de.setGlobalState(v.clippingPlanes,u.state.camera)):u=null,g.pop(),g.length>0?m=g[g.length-1]:m=null};function Hr(b,k,$,J){if(b.visible===!1)return;if(b.layers.test(k.layers)){if(b.isGroup)$=b.renderOrder;else if(b.isLOD)b.autoUpdate===!0&&b.update(k);else if(b.isLight)u.pushLight(b),b.castShadow&&u.pushShadow(b);else if(b.isSprite){if(!b.frustumCulled||Je.intersectsSprite(b)){J&&Ie.setFromMatrixPosition(b.matrixWorld).applyMatrix4(oe);const Se=B.update(b),Pe=b.material;Pe.visible&&m.push(b,Se,Pe,$,Ie.z,null)}}else if((b.isMesh||b.isLine||b.isPoints)&&(!b.frustumCulled||Je.intersectsObject(b))){const Se=B.update(b),Pe=b.material;if(J&&(b.boundingSphere!==void 0?(b.boundingSphere===null&&b.computeBoundingSphere(),Ie.copy(b.boundingSphere.center)):(Se.boundingSphere===null&&Se.computeBoundingSphere(),Ie.copy(Se.boundingSphere.center)),Ie.applyMatrix4(b.matrixWorld).applyMatrix4(oe)),Array.isArray(Pe)){const Ce=Se.groups;for(let ke=0,Ve=Ce.length;ke<Ve;ke++){const Fe=Ce[ke],st=Pe[Fe.materialIndex];st&&st.visible&&m.push(b,Se,st,$,Ie.z,Fe)}}else Pe.visible&&m.push(b,Se,Pe,$,Ie.z,null)}}const pe=b.children;for(let Se=0,Pe=pe.length;Se<Pe;Se++)Hr(pe[Se],k,$,J)}function el(b,k,$,J){const H=b.opaque,pe=b.transmissive,Se=b.transparent;u.setupLightsView($),Ze===!0&&de.setGlobalState(v.clippingPlanes,$),J&&Q.viewport(T.copy(J)),H.length>0&&Gs(H,k,$),pe.length>0&&Gs(pe,k,$),Se.length>0&&Gs(Se,k,$),Q.buffers.depth.setTest(!0),Q.buffers.depth.setMask(!0),Q.buffers.color.setMask(!0),Q.setPolygonOffset(!1)}function tl(b,k,$,J){if(($.isScene===!0?$.overrideMaterial:null)!==null)return;u.state.transmissionRenderTarget[J.id]===void 0&&(u.state.transmissionRenderTarget[J.id]=new Si(1,1,{generateMipmaps:!0,type:se.has("EXT_color_buffer_half_float")||se.has("EXT_color_buffer_float")?ks:An,minFilter:gi,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ht.workingColorSpace}));const pe=u.state.transmissionRenderTarget[J.id],Se=J.viewport||T;pe.setSize(Se.z*v.transmissionResolutionScale,Se.w*v.transmissionResolutionScale);const Pe=v.getRenderTarget(),Ce=v.getActiveCubeFace(),ke=v.getActiveMipmapLevel();v.setRenderTarget(pe),v.getClearColor(N),O=v.getClearAlpha(),O<1&&v.setClearColor(16777215,.5),v.clear(),je&&Ae.render($);const Ve=v.toneMapping;v.toneMapping=Kn;const Fe=J.viewport;if(J.viewport!==void 0&&(J.viewport=void 0),u.setupLightsView(J),Ze===!0&&de.setGlobalState(v.clippingPlanes,J),Gs(b,$,J),W.updateMultisampleRenderTarget(pe),W.updateRenderTargetMipmap(pe),se.has("WEBGL_multisampled_render_to_texture")===!1){let st=!1;for(let mt=0,wt=k.length;mt<wt;mt++){const Mt=k[mt],vt=Mt.object,Be=Mt.geometry,St=Mt.material,ct=Mt.group;if(St.side===Pt&&vt.layers.test(J.layers)){const Zt=St.side;St.side=qt,St.needsUpdate=!0,nl(vt,$,J,Be,St,ct),St.side=Zt,St.needsUpdate=!0,st=!0}}st===!0&&(W.updateMultisampleRenderTarget(pe),W.updateRenderTargetMipmap(pe))}v.setRenderTarget(Pe,Ce,ke),v.setClearColor(N,O),Fe!==void 0&&(J.viewport=Fe),v.toneMapping=Ve}function Gs(b,k,$){const J=k.isScene===!0?k.overrideMaterial:null;for(let H=0,pe=b.length;H<pe;H++){const Se=b[H],Pe=Se.object,Ce=Se.geometry,ke=Se.group;let Ve=Se.material;Ve.allowOverride===!0&&J!==null&&(Ve=J),Pe.layers.test($.layers)&&nl(Pe,k,$,Ce,Ve,ke)}}function nl(b,k,$,J,H,pe){b.onBeforeRender(v,k,$,J,H,pe),b.modelViewMatrix.multiplyMatrices($.matrixWorldInverse,b.matrixWorld),b.normalMatrix.getNormalMatrix(b.modelViewMatrix),H.onBeforeRender(v,k,$,J,b,pe),H.transparent===!0&&H.side===Pt&&H.forceSinglePass===!1?(H.side=qt,H.needsUpdate=!0,v.renderBufferDirect($,k,J,H,b,pe),H.side=jn,H.needsUpdate=!0,v.renderBufferDirect($,k,J,H,b,pe),H.side=Pt):v.renderBufferDirect($,k,J,H,b,pe),b.onAfterRender(v,k,$,J,H,pe)}function Vs(b,k,$){k.isScene!==!0&&(k=be);const J=X.get(b),H=u.state.lights,pe=u.state.shadowsArray,Se=H.state.version,Pe=V.getParameters(b,H.state,pe,k,$),Ce=V.getProgramCacheKey(Pe);let ke=J.programs;J.environment=b.isMeshStandardMaterial?k.environment:null,J.fog=k.fog,J.envMap=(b.isMeshStandardMaterial?ve:me).get(b.envMap||J.environment),J.envMapRotation=J.environment!==null&&b.envMap===null?k.environmentRotation:b.envMapRotation,ke===void 0&&(b.addEventListener("dispose",ne),ke=new Map,J.programs=ke);let Ve=ke.get(Ce);if(Ve!==void 0){if(J.currentProgram===Ve&&J.lightsStateVersion===Se)return sl(b,Pe),Ve}else Pe.uniforms=V.getUniforms(b),b.onBeforeCompile(Pe,v),Ve=V.acquireProgram(Pe,Ce),ke.set(Ce,Ve),J.uniforms=Pe.uniforms;const Fe=J.uniforms;return(!b.isShaderMaterial&&!b.isRawShaderMaterial||b.clipping===!0)&&(Fe.clippingPlanes=de.uniform),sl(b,Pe),J.needsLights=Ah(b),J.lightsStateVersion=Se,J.needsLights&&(Fe.ambientLightColor.value=H.state.ambient,Fe.lightProbe.value=H.state.probe,Fe.directionalLights.value=H.state.directional,Fe.directionalLightShadows.value=H.state.directionalShadow,Fe.spotLights.value=H.state.spot,Fe.spotLightShadows.value=H.state.spotShadow,Fe.rectAreaLights.value=H.state.rectArea,Fe.ltc_1.value=H.state.rectAreaLTC1,Fe.ltc_2.value=H.state.rectAreaLTC2,Fe.pointLights.value=H.state.point,Fe.pointLightShadows.value=H.state.pointShadow,Fe.hemisphereLights.value=H.state.hemi,Fe.directionalShadowMap.value=H.state.directionalShadowMap,Fe.directionalShadowMatrix.value=H.state.directionalShadowMatrix,Fe.spotShadowMap.value=H.state.spotShadowMap,Fe.spotLightMatrix.value=H.state.spotLightMatrix,Fe.spotLightMap.value=H.state.spotLightMap,Fe.pointShadowMap.value=H.state.pointShadowMap,Fe.pointShadowMatrix.value=H.state.pointShadowMatrix),J.currentProgram=Ve,J.uniformsList=null,Ve}function il(b){if(b.uniformsList===null){const k=b.currentProgram.getUniforms();b.uniformsList=Ar.seqWithValue(k.seq,b.uniforms)}return b.uniformsList}function sl(b,k){const $=X.get(b);$.outputColorSpace=k.outputColorSpace,$.batching=k.batching,$.batchingColor=k.batchingColor,$.instancing=k.instancing,$.instancingColor=k.instancingColor,$.instancingMorph=k.instancingMorph,$.skinning=k.skinning,$.morphTargets=k.morphTargets,$.morphNormals=k.morphNormals,$.morphColors=k.morphColors,$.morphTargetsCount=k.morphTargetsCount,$.numClippingPlanes=k.numClippingPlanes,$.numIntersection=k.numClipIntersection,$.vertexAlphas=k.vertexAlphas,$.vertexTangents=k.vertexTangents,$.toneMapping=k.toneMapping}function wh(b,k,$,J,H){k.isScene!==!0&&(k=be),W.resetTextureUnits();const pe=k.fog,Se=J.isMeshStandardMaterial?k.environment:null,Pe=w===null?v.outputColorSpace:w.isXRRenderTarget===!0?w.texture.colorSpace:ss,Ce=(J.isMeshStandardMaterial?ve:me).get(J.envMap||Se),ke=J.vertexColors===!0&&!!$.attributes.color&&$.attributes.color.itemSize===4,Ve=!!$.attributes.tangent&&(!!J.normalMap||J.anisotropy>0),Fe=!!$.morphAttributes.position,st=!!$.morphAttributes.normal,mt=!!$.morphAttributes.color;let wt=Kn;J.toneMapped&&(w===null||w.isXRRenderTarget===!0)&&(wt=v.toneMapping);const Mt=$.morphAttributes.position||$.morphAttributes.normal||$.morphAttributes.color,vt=Mt!==void 0?Mt.length:0,Be=X.get(J),St=u.state.lights;if(Ze===!0&&(j===!0||b!==y)){const kt=b===y&&J.id===M;de.setState(J,b,kt)}let ct=!1;J.version===Be.__version?(Be.needsLights&&Be.lightsStateVersion!==St.state.version||Be.outputColorSpace!==Pe||H.isBatchedMesh&&Be.batching===!1||!H.isBatchedMesh&&Be.batching===!0||H.isBatchedMesh&&Be.batchingColor===!0&&H.colorTexture===null||H.isBatchedMesh&&Be.batchingColor===!1&&H.colorTexture!==null||H.isInstancedMesh&&Be.instancing===!1||!H.isInstancedMesh&&Be.instancing===!0||H.isSkinnedMesh&&Be.skinning===!1||!H.isSkinnedMesh&&Be.skinning===!0||H.isInstancedMesh&&Be.instancingColor===!0&&H.instanceColor===null||H.isInstancedMesh&&Be.instancingColor===!1&&H.instanceColor!==null||H.isInstancedMesh&&Be.instancingMorph===!0&&H.morphTexture===null||H.isInstancedMesh&&Be.instancingMorph===!1&&H.morphTexture!==null||Be.envMap!==Ce||J.fog===!0&&Be.fog!==pe||Be.numClippingPlanes!==void 0&&(Be.numClippingPlanes!==de.numPlanes||Be.numIntersection!==de.numIntersection)||Be.vertexAlphas!==ke||Be.vertexTangents!==Ve||Be.morphTargets!==Fe||Be.morphNormals!==st||Be.morphColors!==mt||Be.toneMapping!==wt||Be.morphTargetsCount!==vt)&&(ct=!0):(ct=!0,Be.__version=J.version);let Zt=Be.currentProgram;ct===!0&&(Zt=Vs(J,k,H));let Ti=!1,Kt=!1,hs=!1;const Et=Zt.getUniforms(),on=Be.uniforms;if(Q.useProgram(Zt.program)&&(Ti=!0,Kt=!0,hs=!0),J.id!==M&&(M=J.id,Kt=!0),Ti||y!==b){Q.buffers.depth.getReversed()&&b.reversedDepth!==!0&&(b._reversedDepth=!0,b.updateProjectionMatrix()),Et.setValue(U,"projectionMatrix",b.projectionMatrix),Et.setValue(U,"viewMatrix",b.matrixWorldInverse);const $t=Et.map.cameraPosition;$t!==void 0&&$t.setValue(U,Ee.setFromMatrixPosition(b.matrixWorld)),ee.logarithmicDepthBuffer&&Et.setValue(U,"logDepthBufFC",2/(Math.log(b.far+1)/Math.LN2)),(J.isMeshPhongMaterial||J.isMeshToonMaterial||J.isMeshLambertMaterial||J.isMeshBasicMaterial||J.isMeshStandardMaterial||J.isShaderMaterial)&&Et.setValue(U,"isOrthographic",b.isOrthographicCamera===!0),y!==b&&(y=b,Kt=!0,hs=!0)}if(H.isSkinnedMesh){Et.setOptional(U,H,"bindMatrix"),Et.setOptional(U,H,"bindMatrixInverse");const kt=H.skeleton;kt&&(kt.boneTexture===null&&kt.computeBoneTexture(),Et.setValue(U,"boneTexture",kt.boneTexture,W))}H.isBatchedMesh&&(Et.setOptional(U,H,"batchingTexture"),Et.setValue(U,"batchingTexture",H._matricesTexture,W),Et.setOptional(U,H,"batchingIdTexture"),Et.setValue(U,"batchingIdTexture",H._indirectTexture,W),Et.setOptional(U,H,"batchingColorTexture"),H._colorsTexture!==null&&Et.setValue(U,"batchingColorTexture",H._colorsTexture,W));const an=$.morphAttributes;if((an.position!==void 0||an.normal!==void 0||an.color!==void 0)&&ce.update(H,$,Zt),(Kt||Be.receiveShadow!==H.receiveShadow)&&(Be.receiveShadow=H.receiveShadow,Et.setValue(U,"receiveShadow",H.receiveShadow)),J.isMeshGouraudMaterial&&J.envMap!==null&&(on.envMap.value=Ce,on.flipEnvMap.value=Ce.isCubeTexture&&Ce.isRenderTargetTexture===!1?-1:1),J.isMeshStandardMaterial&&J.envMap===null&&k.environment!==null&&(on.envMapIntensity.value=k.environmentIntensity),Kt&&(Et.setValue(U,"toneMappingExposure",v.toneMappingExposure),Be.needsLights&&Th(on,hs),pe&&J.fog===!0&&te.refreshFogUniforms(on,pe),te.refreshMaterialUniforms(on,J,z,q,u.state.transmissionRenderTarget[b.id]),Ar.upload(U,il(Be),on,W)),J.isShaderMaterial&&J.uniformsNeedUpdate===!0&&(Ar.upload(U,il(Be),on,W),J.uniformsNeedUpdate=!1),J.isSpriteMaterial&&Et.setValue(U,"center",H.center),Et.setValue(U,"modelViewMatrix",H.modelViewMatrix),Et.setValue(U,"normalMatrix",H.normalMatrix),Et.setValue(U,"modelMatrix",H.matrixWorld),J.isShaderMaterial||J.isRawShaderMaterial){const kt=J.uniformsGroups;for(let $t=0,Gr=kt.length;$t<Gr;$t++){const ii=kt[$t];Xe.update(ii,Zt),Xe.bind(ii,Zt)}}return Zt}function Th(b,k){b.ambientLightColor.needsUpdate=k,b.lightProbe.needsUpdate=k,b.directionalLights.needsUpdate=k,b.directionalLightShadows.needsUpdate=k,b.pointLights.needsUpdate=k,b.pointLightShadows.needsUpdate=k,b.spotLights.needsUpdate=k,b.spotLightShadows.needsUpdate=k,b.rectAreaLights.needsUpdate=k,b.hemisphereLights.needsUpdate=k}function Ah(b){return b.isMeshLambertMaterial||b.isMeshToonMaterial||b.isMeshPhongMaterial||b.isMeshStandardMaterial||b.isShadowMaterial||b.isShaderMaterial&&b.lights===!0}this.getActiveCubeFace=function(){return P},this.getActiveMipmapLevel=function(){return L},this.getRenderTarget=function(){return w},this.setRenderTargetTextures=function(b,k,$){const J=X.get(b);J.__autoAllocateDepthBuffer=b.resolveDepthBuffer===!1,J.__autoAllocateDepthBuffer===!1&&(J.__useRenderToTexture=!1),X.get(b.texture).__webglTexture=k,X.get(b.depthTexture).__webglTexture=J.__autoAllocateDepthBuffer?void 0:$,J.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(b,k){const $=X.get(b);$.__webglFramebuffer=k,$.__useDefaultFramebuffer=k===void 0};const Ch=U.createFramebuffer();this.setRenderTarget=function(b,k=0,$=0){w=b,P=k,L=$;let J=!0,H=null,pe=!1,Se=!1;if(b){const Ce=X.get(b);if(Ce.__useDefaultFramebuffer!==void 0)Q.bindFramebuffer(U.FRAMEBUFFER,null),J=!1;else if(Ce.__webglFramebuffer===void 0)W.setupRenderTarget(b);else if(Ce.__hasExternalTextures)W.rebindTextures(b,X.get(b.texture).__webglTexture,X.get(b.depthTexture).__webglTexture);else if(b.depthBuffer){const Fe=b.depthTexture;if(Ce.__boundDepthTexture!==Fe){if(Fe!==null&&X.has(Fe)&&(b.width!==Fe.image.width||b.height!==Fe.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");W.setupDepthRenderbuffer(b)}}const ke=b.texture;(ke.isData3DTexture||ke.isDataArrayTexture||ke.isCompressedArrayTexture)&&(Se=!0);const Ve=X.get(b).__webglFramebuffer;b.isWebGLCubeRenderTarget?(Array.isArray(Ve[k])?H=Ve[k][$]:H=Ve[k],pe=!0):b.samples>0&&W.useMultisampledRTT(b)===!1?H=X.get(b).__webglMultisampledFramebuffer:Array.isArray(Ve)?H=Ve[$]:H=Ve,T.copy(b.viewport),R.copy(b.scissor),D=b.scissorTest}else T.copy(ge).multiplyScalar(z).floor(),R.copy(Oe).multiplyScalar(z).floor(),D=qe;if($!==0&&(H=Ch),Q.bindFramebuffer(U.FRAMEBUFFER,H)&&J&&Q.drawBuffers(b,H),Q.viewport(T),Q.scissor(R),Q.setScissorTest(D),pe){const Ce=X.get(b.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_CUBE_MAP_POSITIVE_X+k,Ce.__webglTexture,$)}else if(Se){const Ce=k;for(let ke=0;ke<b.textures.length;ke++){const Ve=X.get(b.textures[ke]);U.framebufferTextureLayer(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0+ke,Ve.__webglTexture,$,Ce)}}else if(b!==null&&$!==0){const Ce=X.get(b.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,Ce.__webglTexture,$)}M=-1},this.readRenderTargetPixels=function(b,k,$,J,H,pe,Se,Pe=0){if(!(b&&b.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ce=X.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&Se!==void 0&&(Ce=Ce[Se]),Ce){Q.bindFramebuffer(U.FRAMEBUFFER,Ce);try{const ke=b.textures[Pe],Ve=ke.format,Fe=ke.type;if(!ee.textureFormatReadable(Ve)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!ee.textureTypeReadable(Fe)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}k>=0&&k<=b.width-J&&$>=0&&$<=b.height-H&&(b.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+Pe),U.readPixels(k,$,J,H,Re.convert(Ve),Re.convert(Fe),pe))}finally{const ke=w!==null?X.get(w).__webglFramebuffer:null;Q.bindFramebuffer(U.FRAMEBUFFER,ke)}}},this.readRenderTargetPixelsAsync=async function(b,k,$,J,H,pe,Se,Pe=0){if(!(b&&b.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ce=X.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&Se!==void 0&&(Ce=Ce[Se]),Ce)if(k>=0&&k<=b.width-J&&$>=0&&$<=b.height-H){Q.bindFramebuffer(U.FRAMEBUFFER,Ce);const ke=b.textures[Pe],Ve=ke.format,Fe=ke.type;if(!ee.textureFormatReadable(Ve))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!ee.textureTypeReadable(Fe))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const st=U.createBuffer();U.bindBuffer(U.PIXEL_PACK_BUFFER,st),U.bufferData(U.PIXEL_PACK_BUFFER,pe.byteLength,U.STREAM_READ),b.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+Pe),U.readPixels(k,$,J,H,Re.convert(Ve),Re.convert(Fe),0);const mt=w!==null?X.get(w).__webglFramebuffer:null;Q.bindFramebuffer(U.FRAMEBUFFER,mt);const wt=U.fenceSync(U.SYNC_GPU_COMMANDS_COMPLETE,0);return U.flush(),await Uu(U,wt,4),U.bindBuffer(U.PIXEL_PACK_BUFFER,st),U.getBufferSubData(U.PIXEL_PACK_BUFFER,0,pe),U.deleteBuffer(st),U.deleteSync(wt),pe}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(b,k=null,$=0){const J=Math.pow(2,-$),H=Math.floor(b.image.width*J),pe=Math.floor(b.image.height*J),Se=k!==null?k.x:0,Pe=k!==null?k.y:0;W.setTexture2D(b,0),U.copyTexSubImage2D(U.TEXTURE_2D,$,0,0,Se,Pe,H,pe),Q.unbindTexture()};const Rh=U.createFramebuffer(),Ph=U.createFramebuffer();this.copyTextureToTexture=function(b,k,$=null,J=null,H=0,pe=null){pe===null&&(H!==0?(Fs("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),pe=H,H=0):pe=0);let Se,Pe,Ce,ke,Ve,Fe,st,mt,wt;const Mt=b.isCompressedTexture?b.mipmaps[pe]:b.image;if($!==null)Se=$.max.x-$.min.x,Pe=$.max.y-$.min.y,Ce=$.isBox3?$.max.z-$.min.z:1,ke=$.min.x,Ve=$.min.y,Fe=$.isBox3?$.min.z:0;else{const an=Math.pow(2,-H);Se=Math.floor(Mt.width*an),Pe=Math.floor(Mt.height*an),b.isDataArrayTexture?Ce=Mt.depth:b.isData3DTexture?Ce=Math.floor(Mt.depth*an):Ce=1,ke=0,Ve=0,Fe=0}J!==null?(st=J.x,mt=J.y,wt=J.z):(st=0,mt=0,wt=0);const vt=Re.convert(k.format),Be=Re.convert(k.type);let St;k.isData3DTexture?(W.setTexture3D(k,0),St=U.TEXTURE_3D):k.isDataArrayTexture||k.isCompressedArrayTexture?(W.setTexture2DArray(k,0),St=U.TEXTURE_2D_ARRAY):(W.setTexture2D(k,0),St=U.TEXTURE_2D),U.pixelStorei(U.UNPACK_FLIP_Y_WEBGL,k.flipY),U.pixelStorei(U.UNPACK_PREMULTIPLY_ALPHA_WEBGL,k.premultiplyAlpha),U.pixelStorei(U.UNPACK_ALIGNMENT,k.unpackAlignment);const ct=U.getParameter(U.UNPACK_ROW_LENGTH),Zt=U.getParameter(U.UNPACK_IMAGE_HEIGHT),Ti=U.getParameter(U.UNPACK_SKIP_PIXELS),Kt=U.getParameter(U.UNPACK_SKIP_ROWS),hs=U.getParameter(U.UNPACK_SKIP_IMAGES);U.pixelStorei(U.UNPACK_ROW_LENGTH,Mt.width),U.pixelStorei(U.UNPACK_IMAGE_HEIGHT,Mt.height),U.pixelStorei(U.UNPACK_SKIP_PIXELS,ke),U.pixelStorei(U.UNPACK_SKIP_ROWS,Ve),U.pixelStorei(U.UNPACK_SKIP_IMAGES,Fe);const Et=b.isDataArrayTexture||b.isData3DTexture,on=k.isDataArrayTexture||k.isData3DTexture;if(b.isDepthTexture){const an=X.get(b),kt=X.get(k),$t=X.get(an.__renderTarget),Gr=X.get(kt.__renderTarget);Q.bindFramebuffer(U.READ_FRAMEBUFFER,$t.__webglFramebuffer),Q.bindFramebuffer(U.DRAW_FRAMEBUFFER,Gr.__webglFramebuffer);for(let ii=0;ii<Ce;ii++)Et&&(U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,X.get(b).__webglTexture,H,Fe+ii),U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,X.get(k).__webglTexture,pe,wt+ii)),U.blitFramebuffer(ke,Ve,Se,Pe,st,mt,Se,Pe,U.DEPTH_BUFFER_BIT,U.NEAREST);Q.bindFramebuffer(U.READ_FRAMEBUFFER,null),Q.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else if(H!==0||b.isRenderTargetTexture||X.has(b)){const an=X.get(b),kt=X.get(k);Q.bindFramebuffer(U.READ_FRAMEBUFFER,Rh),Q.bindFramebuffer(U.DRAW_FRAMEBUFFER,Ph);for(let $t=0;$t<Ce;$t++)Et?U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,an.__webglTexture,H,Fe+$t):U.framebufferTexture2D(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,an.__webglTexture,H),on?U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,kt.__webglTexture,pe,wt+$t):U.framebufferTexture2D(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,kt.__webglTexture,pe),H!==0?U.blitFramebuffer(ke,Ve,Se,Pe,st,mt,Se,Pe,U.COLOR_BUFFER_BIT,U.NEAREST):on?U.copyTexSubImage3D(St,pe,st,mt,wt+$t,ke,Ve,Se,Pe):U.copyTexSubImage2D(St,pe,st,mt,ke,Ve,Se,Pe);Q.bindFramebuffer(U.READ_FRAMEBUFFER,null),Q.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else on?b.isDataTexture||b.isData3DTexture?U.texSubImage3D(St,pe,st,mt,wt,Se,Pe,Ce,vt,Be,Mt.data):k.isCompressedArrayTexture?U.compressedTexSubImage3D(St,pe,st,mt,wt,Se,Pe,Ce,vt,Mt.data):U.texSubImage3D(St,pe,st,mt,wt,Se,Pe,Ce,vt,Be,Mt):b.isDataTexture?U.texSubImage2D(U.TEXTURE_2D,pe,st,mt,Se,Pe,vt,Be,Mt.data):b.isCompressedTexture?U.compressedTexSubImage2D(U.TEXTURE_2D,pe,st,mt,Mt.width,Mt.height,vt,Mt.data):U.texSubImage2D(U.TEXTURE_2D,pe,st,mt,Se,Pe,vt,Be,Mt);U.pixelStorei(U.UNPACK_ROW_LENGTH,ct),U.pixelStorei(U.UNPACK_IMAGE_HEIGHT,Zt),U.pixelStorei(U.UNPACK_SKIP_PIXELS,Ti),U.pixelStorei(U.UNPACK_SKIP_ROWS,Kt),U.pixelStorei(U.UNPACK_SKIP_IMAGES,hs),pe===0&&k.generateMipmaps&&U.generateMipmap(St),Q.unbindTexture()},this.initRenderTarget=function(b){X.get(b).__webglFramebuffer===void 0&&W.setupRenderTarget(b)},this.initTexture=function(b){b.isCubeTexture?W.setTextureCube(b,0):b.isData3DTexture?W.setTexture3D(b,0):b.isDataArrayTexture||b.isCompressedArrayTexture?W.setTexture2DArray(b,0):W.setTexture2D(b,0),Q.unbindTexture()},this.resetState=function(){P=0,L=0,w=null,Q.reset(),xe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Tn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=ht._getDrawingBufferColorSpace(e),t.unpackColorSpace=ht._getUnpackColorSpace()}}function _n(i,e=!1){const t=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),r={},o={},a=i[0].morphTargetsRelative,c=new Ct;let l=0;for(let h=0;h<i.length;++h){const f=i[h];let d=0;if(t!==(f.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const p in f.attributes){if(!n.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+p+'" attribute exists among all geometries, or in none of them.'),null;r[p]===void 0&&(r[p]=[]),r[p].push(f.attributes[p]),d++}if(d!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(a!==f.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const p in f.morphAttributes){if(!s.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;o[p]===void 0&&(o[p]=[]),o[p].push(f.morphAttributes[p])}if(e){let p;if(t)p=f.index.count;else if(f.attributes.position!==void 0)p=f.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;c.addGroup(l,p,h),l+=p}}if(t){let h=0;const f=[];for(let d=0;d<i.length;++d){const p=i[d].index;for(let _=0;_<p.count;++_)f.push(p.getX(_)+h);h+=i[d].attributes.position.count}c.setIndex(f)}for(const h in r){const f=Mc(r[h]);if(!f)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;c.setAttribute(h,f)}for(const h in o){const f=o[h][0].length;if(f===0)break;c.morphAttributes=c.morphAttributes||{},c.morphAttributes[h]=[];for(let d=0;d<f;++d){const p=[];for(let x=0;x<o[h].length;++x)p.push(o[h][x][d]);const _=Mc(p);if(!_)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;c.morphAttributes[h].push(_)}}return c}function Mc(i){let e,t,n,s=-1,r=0;for(let l=0;l<i.length;++l){const h=i[l];if(e===void 0&&(e=h.array.constructor),e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=h.itemSize),t!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=h.gpuType),s!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*t}const o=new e(r),a=new Yt(o,t,n);let c=0;for(let l=0;l<i.length;++l){const h=i[l];if(h.isInterleavedBufferAttribute){const f=c/t;for(let d=0,p=h.count;d<p;d++)for(let _=0;_<t;_++){const x=h.getComponent(d,_);a.setComponent(d+f,_,x)}}else o.set(h.array,c);c+=h.count*t}return s!==void 0&&(a.gpuType=s),a}const Ss=new I;function cn(i,e,t,n,s,r){const o=2*Math.PI*s/4,a=Math.max(r-2*s,0),c=Math.PI/4;Ss.copy(e),Ss[n]=0,Ss.normalize();const l=.5*o/(o+a),h=1-Ss.angleTo(i)/c;return Math.sign(Ss[t])===1?h*l:a/(o+a)+l+l*(1-h)}class Ka extends ti{constructor(e=1,t=1,n=1,s=2,r=.1){const o=s*2+1;if(r=Math.min(e/2,t/2,n/2,r),super(1,1,1,o,o,o),this.type="RoundedBoxGeometry",this.parameters={width:e,height:t,depth:n,segments:s,radius:r},o===1)return;const a=this.toNonIndexed();this.index=null,this.attributes.position=a.attributes.position,this.attributes.normal=a.attributes.normal,this.attributes.uv=a.attributes.uv;const c=new I,l=new I,h=new I(e,t,n).divideScalar(2).subScalar(r),f=this.attributes.position.array,d=this.attributes.normal.array,p=this.attributes.uv.array,_=f.length/6,x=new I,m=.5/o;for(let u=0,g=0;u<f.length;u+=3,g+=2)switch(c.fromArray(f,u),l.copy(c),l.x-=Math.sign(l.x)*m,l.y-=Math.sign(l.y)*m,l.z-=Math.sign(l.z)*m,l.normalize(),f[u+0]=h.x*Math.sign(c.x)+l.x*r,f[u+1]=h.y*Math.sign(c.y)+l.y*r,f[u+2]=h.z*Math.sign(c.z)+l.z*r,d[u+0]=l.x,d[u+1]=l.y,d[u+2]=l.z,Math.floor(u/_)){case 0:x.set(1,0,0),p[g+0]=cn(x,l,"z","y",r,n),p[g+1]=1-cn(x,l,"y","z",r,t);break;case 1:x.set(-1,0,0),p[g+0]=1-cn(x,l,"z","y",r,n),p[g+1]=1-cn(x,l,"y","z",r,t);break;case 2:x.set(0,1,0),p[g+0]=1-cn(x,l,"x","z",r,e),p[g+1]=cn(x,l,"z","x",r,n);break;case 3:x.set(0,-1,0),p[g+0]=1-cn(x,l,"x","z",r,e),p[g+1]=1-cn(x,l,"z","x",r,n);break;case 4:x.set(0,0,1),p[g+0]=1-cn(x,l,"x","y",r,e),p[g+1]=1-cn(x,l,"y","x",r,t);break;case 5:x.set(0,0,-1),p[g+0]=cn(x,l,"x","y",r,e),p[g+1]=1-cn(x,l,"y","x",r,t);break}}static fromJSON(e){return new Ka(e.width,e.height,e.depth,e.segments,e.radius)}}const Ot=(i,e,t=0)=>new I(i,t,-e);function At(i,e,t){const n=document.createElement("canvas");n.width=i,n.height=e,t(n.getContext("2d"));const s=new sh(n);return s.wrapS=s.wrapT=Ls,s.anisotropy=4,s.colorSpace=en,s}function ja(i,e,t,n=2.2){const s=document.createElement("canvas");s.width=i,s.height=e;const r=s.getContext("2d");t(r);const o=r.getImageData(0,0,i,e).data,a=r.createImageData(i,e),c=(h,f)=>o[((f+e)%e*i+(h+i)%i)*4]/255;for(let h=0;h<e;h++)for(let f=0;f<i;f++){const d=(c(f-1,h)-c(f+1,h))*n,p=(c(f,h-1)-c(f,h+1))*n,_=1/Math.hypot(d,p,1),x=(h*i+f)*4;a.data[x]=(d*_*.5+.5)*255,a.data[x+1]=(p*_*.5+.5)*255,a.data[x+2]=_*255,a.data[x+3]=255}r.putImageData(a,0,0);const l=new sh(s);return l.wrapS=l.wrapT=Ls,l.anisotropy=4,l}function Sc(){let i=1234567;const e=()=>(i=i*16807%2147483647,i/2147483647),t=[];for(let c=0;c<5200;c++)t.push({kind:0,x:e()*512,y:e()*512,r:.8+e()*1.8,a:e()});for(let c=0;c<9;c++)t.push({kind:1,x:e()*512,y:e()*512,r:34+e()*80,a:e()});for(let c=0;c<7;c++)t.push({kind:2,x:e()*512,y:e()*512,r:40+e()*90,a:e()});for(let c=0;c<3;c++)t.push({kind:3,x:60+e()*390,y:e()*512,r:17,a:e()});const n=[];for(let c=0;c<8;c++){const l=[e()*512,e()*512];for(let h=0;h<6;h++)l.push(l[l.length-2]+(e()-.5)*90,l[l.length-1]+e()*60);n.push(l)}const s=[.2,.37,.63,.8],r=At(512,512,c=>{c.fillStyle="#262b33",c.fillRect(0,0,512,512);for(const l of s){const h=c.createLinearGradient((l-.055)*512,0,(l+.055)*512,0);h.addColorStop(0,"rgba(0,0,0,0)"),h.addColorStop(.5,"rgba(8,10,14,0.42)"),h.addColorStop(1,"rgba(0,0,0,0)"),c.fillStyle=h,c.fillRect((l-.055)*512,0,.11*512,512)}for(const l of t){if(l.kind===0&&(c.fillStyle=`rgba(${150+l.a*80},${155+l.a*80},${170+l.a*70},${.05+l.a*.13})`,c.fillRect(l.x,l.y,l.r,l.r)),l.kind===1&&(c.fillStyle=`rgba(10,12,16,${.16+l.a*.2})`,c.fillRect(l.x-l.r/2,l.y-l.r/3,l.r,l.r*.66),c.strokeStyle="rgba(0,0,0,0.5)",c.lineWidth=3,c.strokeRect(l.x-l.r/2,l.y-l.r/3,l.r,l.r*.66)),l.kind===2){const h=c.createRadialGradient(l.x,l.y,2,l.x,l.y,l.r);h.addColorStop(0,"rgba(120,160,220,0.34)"),h.addColorStop(.7,"rgba(90,120,180,0.16)"),h.addColorStop(1,"rgba(90,120,180,0)"),c.fillStyle=h,c.beginPath(),c.ellipse(l.x,l.y,l.r,l.r*.55,l.a*3,0,7),c.fill()}if(l.kind===3){c.fillStyle="#171b20",c.beginPath(),c.arc(l.x,l.y,l.r,0,7),c.fill(),c.strokeStyle="rgba(190,200,215,0.5)",c.lineWidth=3,c.beginPath(),c.arc(l.x,l.y,l.r-3,0,7),c.stroke(),c.strokeStyle="rgba(0,0,0,0.7)";for(let h=-2;h<=2;h++)c.beginPath(),c.moveTo(l.x-l.r+4,l.y+h*6),c.lineTo(l.x+l.r-4,l.y+h*6),c.stroke()}}c.strokeStyle="rgba(5,6,8,0.65)",c.lineWidth=2.4;for(const l of n){c.beginPath(),c.moveTo(l[0],l[1]);for(let h=2;h<l.length;h+=2)c.lineTo(l[h],l[h+1]);c.stroke()}}),o=At(512,512,c=>{c.fillStyle="#8a8a8a",c.fillRect(0,0,512,512);for(const l of s){const h=c.createLinearGradient((l-.06)*512,0,(l+.06)*512,0);h.addColorStop(0,"rgba(20,20,20,0)"),h.addColorStop(.5,"rgba(18,18,18,0.95)"),h.addColorStop(1,"rgba(20,20,20,0)"),c.fillStyle=h,c.fillRect((l-.06)*512,0,.12*512,512)}for(const l of t){if(l.kind===2){const h=c.createRadialGradient(l.x,l.y,2,l.x,l.y,l.r);h.addColorStop(0,"rgba(5,5,5,0.98)"),h.addColorStop(1,"rgba(5,5,5,0)"),c.fillStyle=h,c.beginPath(),c.ellipse(l.x,l.y,l.r,l.r*.55,l.a*3,0,7),c.fill()}l.kind===1&&(c.fillStyle="rgba(190,190,190,0.5)",c.fillRect(l.x-l.r/2,l.y-l.r/3,l.r,l.r*.66)),l.kind===0&&l.a>.7&&(c.fillStyle="rgba(210,210,210,0.35)",c.fillRect(l.x,l.y,l.r,l.r))}});o.colorSpace=xn;const a=ja(512,512,c=>{c.fillStyle="#808080",c.fillRect(0,0,512,512);for(const l of t){if(l.kind===0){const h=90+Math.floor(l.a*90);c.fillStyle=`rgb(${h},${h},${h})`,c.fillRect(l.x,l.y,l.r,l.r)}l.kind===3&&(c.fillStyle="#3a3a3a",c.beginPath(),c.arc(l.x,l.y,l.r,0,7),c.fill(),c.strokeStyle="#c8c8c8",c.lineWidth=4,c.beginPath(),c.arc(l.x,l.y,l.r-2,0,7),c.stroke()),l.kind===1&&(c.strokeStyle="#404040",c.lineWidth=4,c.strokeRect(l.x-l.r/2,l.y-l.r/3,l.r,l.r*.66))}c.strokeStyle="#2c2c2c",c.lineWidth=3;for(const l of n){c.beginPath(),c.moveTo(l[0],l[1]);for(let h=2;h<l.length;h+=2)c.lineTo(l[h],l[h+1]);c.stroke()}},1.6);return{map:r,roughnessMap:o,normalMap:a}}function kg(){let i=987654;const e=()=>(i=i*16807%2147483647,i/2147483647),t=Array.from({length:4200},()=>[e()*512,e()*512,e()]),n=Array.from({length:12},()=>[e()*512,e()*512,30+e()*90]),s=(c,l,h)=>{c.strokeStyle=l,c.lineWidth=h;for(let f=0;f<=4;f++)c.beginPath(),c.moveTo(f*128,0),c.lineTo(f*128,512),c.stroke(),c.beginPath(),c.moveTo(0,f*128),c.lineTo(512,f*128),c.stroke()},r=At(512,512,c=>{c.fillStyle="#565d66",c.fillRect(0,0,512,512);for(const[l,h,f]of t)c.fillStyle=`rgba(${f>.5?"220,225,235":"10,12,16"},${.05+f*.1})`,c.fillRect(l,h,2,2);for(const[l,h,f]of n){const d=c.createRadialGradient(l,h,2,l,h,f);d.addColorStop(0,"rgba(18,20,24,0.34)"),d.addColorStop(1,"rgba(18,20,24,0)"),c.fillStyle=d,c.fillRect(l-f,h-f,f*2,f*2)}s(c,"rgba(12,14,18,0.75)",5),s(c,"rgba(255,255,255,0.1)",1.5)}),o=At(512,512,c=>{c.fillStyle="#b4b4b4",c.fillRect(0,0,512,512);for(const[l,h,f]of n){const d=c.createRadialGradient(l,h,2,l,h,f);d.addColorStop(0,"rgba(40,40,40,0.8)"),d.addColorStop(1,"rgba(40,40,40,0)"),c.fillStyle=d,c.fillRect(l-f,h-f,f*2,f*2)}});o.colorSpace=xn;const a=ja(512,512,c=>{c.fillStyle="#8c8c8c",c.fillRect(0,0,512,512);for(const[l,h,f]of t){const d=100+Math.floor(f*70);c.fillStyle=`rgb(${d},${d},${d})`,c.fillRect(l,h,2,2)}s(c,"#2a2a2a",6)},1.8);for(const c of[r,o,a])c.repeat.set(2.4,2.4);return{map:r,roughnessMap:o,normalMap:a}}const Mh=i=>{let e=i>>>0;return()=>{e|=0,e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}},Hg=(i,e,t,n,s="stone")=>{const r=Mh(e),o=["#ffd98c","#ffb36b","#ffe9b0","#f7c873"],a=["#cfe6ff","#a8d4f0","#e6f2ff"],c=["#0d1420","#14202f","#1a2739","#101a28","#232f42"],l=[],h=[];for(let u=6;u<500;){const g=s==="glass"?58+r()*62:40+r()*54;h.push({x:u,w:g}),u+=g+9+r()*16}const f=[];for(let u=8;u<500;){const g=s==="glass"?52+r()*40:44+r()*38;f.push({y:u,h:g}),u+=g+10+r()*18}for(const u of f){const g=r();for(const E of h){if(r()<(s==="glass"?.04:.16))continue;const v=r()<t*(.2+g*1.05)?r()<.72?o[Math.floor(r()*o.length)]:a[Math.floor(r()*a.length)]:null;l.push({x:E.x,y:u.y,w:E.w-6,h:u.h-7,lit:v,a:.45+r()*.55,blind:r()<.4?r()*.8:0})}}const d=u=>{if(u.fillStyle=i,u.fillRect(0,0,512,512),s==="brick"){for(let g=0;g<512;g+=11){u.fillStyle="rgba(0,0,0,0.28)",u.fillRect(0,g,512,2);for(let E=g/11%2*22;E<512;E+=44)u.fillRect(E,g,2,11)}for(let g=0;g<900;g++)u.fillStyle=`rgba(${r()>.5?"255,190,150":"30,10,5"},${r()*.12})`,u.fillRect(r()*512,r()*512,20+r()*22,8)}if(s==="glass"){const g=u.createLinearGradient(0,0,512,512);g.addColorStop(0,"rgba(140,190,240,0.34)"),g.addColorStop(.45,"rgba(20,40,70,0.12)"),g.addColorStop(.72,"rgba(255,170,100,0.2)"),g.addColorStop(1,"rgba(10,20,40,0.3)"),u.fillStyle=g,u.fillRect(0,0,512,512)}if(s==="stone"){u.strokeStyle="rgba(0,0,0,0.2)",u.lineWidth=2;for(let g=0;g<512;g+=64)u.beginPath(),u.moveTo(0,g),u.lineTo(512,g),u.stroke();for(let g=0;g<512;g+=96)u.beginPath(),u.moveTo(g,0),u.lineTo(g,512),u.stroke()}for(let g=0;g<2600;g++)u.fillStyle=`rgba(${r()>.5?"255,255,255":"0,0,0"},${r()*.05})`,u.fillRect(r()*512,r()*512,3+r()*22,2+r()*8);for(const g of f)u.fillStyle="rgba(0,0,0,0.34)",u.fillRect(0,g.y+g.h-4,512,4),u.fillStyle="rgba(255,255,255,0.07)",u.fillRect(0,g.y-3,512,2);for(const g of h)r()<.5&&(u.fillStyle="rgba(0,0,0,0.26)",u.fillRect(g.x+g.w-2,0,4,512))},p=At(512,512,u=>{d(u);for(const g of l){if(u.globalAlpha=1,u.fillStyle=g.lit??c[Math.floor(r()*c.length)],g.lit&&(u.globalAlpha=g.a),u.fillRect(g.x,g.y,g.w,g.h),u.globalAlpha=1,g.blind>0&&(u.fillStyle="rgba(8,12,20,0.72)",u.fillRect(g.x,g.y,g.w,g.h*g.blind)),u.fillStyle="rgba(0,0,0,0.55)",u.fillRect(g.x,g.y,g.w,4),u.fillRect(g.x,g.y,3,g.h),u.fillStyle="rgba(255,255,255,0.2)",u.fillRect(g.x,g.y+g.h-2,g.w,2),s!=="glass"&&g.a>.82){u.fillStyle="#9aa2ac",u.fillRect(g.x+g.w*.55,g.y+g.h-13,g.w*.38,12),u.fillStyle="rgba(0,0,0,0.45)";for(let E=0;E<3;E++)u.fillRect(g.x+g.w*.58,g.y+g.h-10+E*4,g.w*.32,2)}g.w>42&&(u.fillStyle="rgba(0,0,0,0.4)",u.fillRect(g.x+g.w/2-1,g.y,3,g.h))}}),_=At(512,512,u=>{u.fillStyle="#000",u.fillRect(0,0,512,512);for(const g of l)g.lit&&(u.fillStyle=g.lit,u.globalAlpha=g.a,u.fillRect(g.x,g.y+g.h*g.blind,g.w,g.h*(1-g.blind)));u.globalAlpha=1}),x=ja(512,512,u=>{u.fillStyle="#b0b0b0",u.fillRect(0,0,512,512);for(const g of f)u.fillStyle="#6a6a6a",u.fillRect(0,g.y+g.h-4,512,5);for(const g of l)u.fillStyle="#383838",u.fillRect(g.x,g.y,g.w,g.h),u.fillStyle="#d8d8d8",u.fillRect(g.x,g.y+g.h-3,g.w,3);if(s==="brick")for(let g=0;g<512;g+=11)u.fillStyle="#707070",u.fillRect(0,g,512,2)},2.4),m=At(512,512,u=>{u.fillStyle=s==="glass"?"#4a4a4a":"#c2c2c2",u.fillRect(0,0,512,512);for(const g of l)u.fillStyle="#161616",u.fillRect(g.x,g.y,g.w,g.h);for(let g=0;g<500;g++)u.fillStyle=`rgba(${r()>.5?230:90},${r()>.5?230:90},90,0.16)`,u.fillRect(r()*512,r()*512,14+r()*30,8+r()*18)});m.colorSpace=xn;for(const u of[p,_,x,m])u.repeat.set(n,n);return new Ge({map:p,emissiveMap:_,normalMap:x,roughnessMap:m,normalScale:new fe(.85,.85),emissive:16777215,emissiveIntensity:.7,roughness:1,metalness:s==="glass"?.55:.08,envMapIntensity:s==="glass"?1.35:.8})},qi=(i,e)=>{const t=Mh(i),n=At(512,128,s=>{s.fillStyle="#1c2129",s.fillRect(0,0,512,128),s.fillStyle=e,s.fillRect(0,0,512,26),s.fillStyle="rgba(255,255,255,0.85)";for(let r=14;r<480;r+=34+t()*60)s.fillRect(r,8,18+t()*42,10);for(let r=8;r<500;){const o=52+t()*78,a=s.createLinearGradient(0,34,0,128),c=t()<.78;a.addColorStop(0,c?"#ffdf9e":"#bfe2ff"),a.addColorStop(1,c?"#8a5a28":"#33506e"),s.fillStyle=a,s.globalAlpha=.72+t()*.28,s.fillRect(r,36,o-10,86),s.globalAlpha=1,s.fillStyle="rgba(0,0,0,0.55)";for(let l=r+16;l<r+o-12;l+=18)s.fillRect(l,36,3,86);if(t()<.3)for(let l=0;l<o-10;l+=16)s.fillStyle=l/16%2?"rgba(20,24,32,0.9)":e,s.fillRect(r+l,30,16,9);r+=o+8}});return n.repeat.set(.045,.24),new Ge({map:n,emissiveMap:n,emissive:16777215,emissiveIntensity:.34,roughness:.6})},Gg=()=>At(256,256,i=>{i.fillStyle="#2b3342",i.fillRect(0,0,256,256);for(let e=0;e<5e3;e++)i.fillStyle=`rgba(200,205,215,${Math.random()*.09})`,i.fillRect(Math.random()*256,Math.random()*256,2,2);i.strokeStyle="rgba(0,0,0,0.35)",i.lineWidth=3,i.strokeRect(4,4,248,248)});function Yi(i,e,t,n){const s=e.clone().sub(i),r=s.length();s.normalize();const o=new I(-s.z,0,s.x).multiplyScalar(t/2),a=new Ct,c=[i.clone().add(o),i.clone().sub(o),e.clone().add(o),e.clone().sub(o)];return c.forEach(l=>{l.y=n}),a.setFromPoints(c),a.setIndex([0,1,2,1,3,2]),a.setAttribute("uv",new pt([0,0,1,0,0,r/14,1,r/14],2)),a.computeVertexNormals(),a}const zn=new Map;function rt(i,e,t,n=.12){const s=`r${i},${e},${t},${n}`;return zn.has(s)||zn.set(s,new Ka(i,e,t,3,Math.min(n,e/2.01,t/2.01))),zn.get(s)}function at(i,e,t){const n=`b${i},${e},${t}`;return zn.has(n)||zn.set(n,new ti(i,e,t)),zn.get(n)}function Vt(i,e,t,n=14){const s=`c${i},${e},${t},${n}`;return zn.has(s)||zn.set(s,new Bt(i,e,t,n)),zn.get(s)}const Po=new Map,Ca=i=>(Po.has(i)||Po.set(i,new Qi({color:i,metalness:.42,roughness:.24,clearcoat:1,clearcoatRoughness:.14,envMapIntensity:1.3})),Po.get(i)),it={glass:new Qi({color:2242124,metalness:.9,roughness:.06,clearcoat:1,envMapIntensity:1.7}),trim:new Ge({color:1316636,roughness:.65,metalness:.3}),chrome:new Ge({color:13094616,metalness:.95,roughness:.18}),tyre:new Ge({color:1118484,roughness:.92,bumpMap:At(128,32,i=>{i.fillStyle="#808080",i.fillRect(0,0,128,32),i.fillStyle="#2a2a2a";for(let e=0;e<128;e+=10)i.save(),i.translate(e,16),i.rotate(.5),i.fillRect(-2,-20,4,40),i.restore()}),bumpScale:.6}),head:new Ge({color:16773828,emissive:16768906,emissiveIntensity:3.4}),drl:new Ge({color:15398655,emissive:12575487,emissiveIntensity:2.6}),tail:new Ge({color:6949386,emissive:14159631,emissiveIntensity:1.35}),white:new Qi({color:15922422,metalness:.25,roughness:.35,clearcoat:.6})};function Ec(i,e,t,n){return At(320,128,s=>{s.fillStyle=e,s.strokeStyle=n,s.lineWidth=12,s.beginPath(),s.roundRect(8,8,304,112,34),s.fill(),s.stroke(),s.fillStyle=t,s.font="900 64px Arial",s.textAlign="center",s.textBaseline="middle",s.fillText(i,160,68)})}function Sr(i,e,t,n=""){return At(256,96,s=>{s.fillStyle=e,s.fillRect(0,0,256,96),s.fillStyle=t,s.font="900 52px Arial",s.textAlign="center",s.textBaseline="middle",s.fillText(i,128,n?38:50),n&&(s.font="700 24px Arial",s.fillText(n,128,74))})}const Vg=()=>At(128,32,i=>{for(let e=0;e<2;e++)for(let t=0;t<16;t++)i.fillStyle=(t+e)%2?"#111":"#f5f5f5",i.fillRect(t*8,e*16,8,16)}),Fr=()=>At(128,128,i=>{const e=i.createRadialGradient(64,64,2,64,64,64);e.addColorStop(0,"rgba(255,255,255,0.9)"),e.addColorStop(.35,"rgba(255,255,255,0.35)"),e.addColorStop(1,"rgba(255,255,255,0)"),i.fillStyle=e,i.fillRect(0,0,128,128)});let Yn=null;function We(i,e,t,n,s,r,o=0){const a=new De(e,t);return a.position.set(n,s,r),a.rotation.z=o,a.castShadow=!0,i.add(a),a}function bc(i,e={}){const t=new Xt,n=new Xt;t.add(n);const s=Ca(i),r=e.variant??0,o=!!e.taxi;We(n,rt(5.05,.54,1.94,.17),s,0,.52,0),We(n,rt(4.7,.32,1.86,.15),s,-.05,.86,0),We(n,rt(1.75,.17,1.7,.08),s,1.62,.98,0,-.06),r!==3&&We(n,rt(1.2,.15,1.74,.07),s,-1.94,1,0,.04),We(n,rt(.34,.42,1.98,.14),it.trim,2.42,.5,0),We(n,rt(.3,.42,1.98,.14),it.trim,-2.42,.52,0),We(n,at(.1,.26,1.15),it.trim,2.56,.78,0),We(n,at(4.3,.16,2.06),it.trim,0,.3,0);const a=r===3?{len:1.7,x:1.25,h:.88}:r===4?{len:1.8,x:.85,h:.66}:r===2?{len:2.9,x:-.35,h:.72}:r===1?{len:2.7,x:-.45,h:.58}:{len:2.5,x:-.38,h:.54},c=1+a.h/2;if(We(n,rt(a.len,a.h,1.68,.2),it.glass,a.x,c,0),We(n,rt(a.len*.74,.11,1.46,.05),s,a.x-.1,c+a.h/2+.02,0),o){for(const v of[.85,-.85])We(n,at(.09,a.h*.92,.07),it.trim,a.x+.12,c,v);for(const v of[.98,-.98])We(n,at(4.2,.045,.02),it.chrome,-.05,.92,v)}for(const v of o?[.8,-.8]:[])We(n,at(.14,a.h,.1),s,a.x+a.len/2-.18,c,v,-.32),We(n,at(.16,a.h,.1),s,a.x-a.len/2+.2,c,v,.3),We(n,at(.3,.07,.07),it.trim,a.x+a.len/2-.05,c+.08,v*1.14),We(n,rt(.34,.2,.1,.04),s,a.x+a.len/2-.05,c+.1,v*1.24);if(r===2)for(const v of[.62,-.62])We(n,Vt(.045,.045,2.2,8),it.chrome,a.x-.1,c+a.h/2+.16,v).rotation.z=Math.PI/2;if(r===4){for(const v of[.92,-.92])We(n,at(1.9,.5,.12),s,-1.45,1.05,v);We(n,at(.12,.5,1.9),s,-2.38,1.05,0)}r===3&&We(n,rt(2.9,1.15,1.94,.14),s,-.95,1.42,0);for(const v of[.64,-.64]){We(n,rt(.16,.24,.52,.07),it.trim,2.5,.86,v),We(n,rt(.1,.17,.44,.06),it.head,2.58,.86,v),We(n,at(.06,.05,.46),it.drl,2.62,.99,v);for(let C=0;C<(o?3:1);C++)We(n,rt(.1,.15,o?.15:.44,.04),it.tail,-2.56,.84,o?v+(C-1)*.19*Math.sign(v):v);if(o){We(n,at(.08,.07,.3),new Ge({color:8010757,emissive:16747546,emissiveIntensity:.9}),2.6,.72,v);const C=We(n,Vt(.055,.055,.22,10),it.chrome,-2.6,.3,v*.82);C.rotation.z=Math.PI/2}}We(n,at(.08,.07,1.5),it.tail,-2.57,.93,0),We(n,at(.1,.14,.66),it.trim,-2.57,.8,0);const l=We(n,at(.08,a.h*.72,1.42),it.glass,a.x-a.len/2+.02,c+.04,0,.34);l.castShadow=!1;const h=We(n,at(.08,a.h*.72,1.42),it.glass,a.x+a.len/2-.02,c+.04,0,-.36);if(h.castShadow=!1,We(n,at(.05,.19,.58),it.white,-2.62,.8,0),o){We(n,at(.06,.05,1.72),it.trim,-2.58,1.02,0),We(n,rt(.42,.07,1.66,.03),s,-2.34,1.13,0,.1);for(const v of[-.6,-.2,.2,.6])We(n,at(.3,.2,.06),it.trim,-2.5,.26,v)}const f=[],d=[],p=new xi(.5,.08,8,20,Math.PI),_=[];for(const[v,C,P]of[[1.62,.98,1],[1.62,-.98,1],[-1.62,.98,0],[-1.62,-.98,0]]){if(o){const T=new De(p,it.trim);T.position.set(v,.42,C*1.02),n.add(T)}const L=new Xt;L.position.set(v,.4,C),t.add(L);const w=new Xt;L.add(w);const M=new De(Vt(.4,.4,.3,28),it.tyre);M.rotation.x=Math.PI/2,w.add(M);const y=new De(Vt(.23,.23,.32,16),it.chrome);if(y.rotation.x=Math.PI/2,w.add(y),o){const T=new De(Vt(.09,.09,.36,10),it.chrome);T.rotation.x=Math.PI/2,w.add(T)}if(o){const T=new De(new tn(.34,24),new ot({color:2764340,transparent:!0,opacity:0,depthWrite:!1}));T.position.z=Math.sign(C)*.17,C<0&&(T.rotation.y=Math.PI),L.add(T),_.push(T)}f.push(w),P&&d.push(L)}t.userData.spins=f,t.userData.steers=d,t.userData.shell=n,t.userData.blurDiscs=_;const x=e.taxi||e.police;if(e.taxi)for(const v of[1.02,-1.02]){for(const C of[.62,-.55])We(n,at(.035,.62,.02),it.trim,C,.78,v);for(const C of[.35,-.82])We(n,at(.3,.05,.03),it.chrome,C,.98,v)}if(e.taxi){const v=new Ge({map:Sr("TAXI","#fff6d8","#161006"),emissive:16766826,emissiveIntensity:.9,emissiveMap:Sr("TAXI","#000","#ffd76a")});We(n,rt(.82,.26,.42,.05),v,a.x-.08,c+a.h/2+.18,0);const C=new Ge({map:Vg(),roughness:.5});C.map.repeat.set(3,1);for(const P of[1.03,-1.03]){const L=new De(new nn(4.4,.3),C);L.position.set(0,.64,P),P<0&&(L.rotation.y=Math.PI),n.add(L)}}if(e.police){const v=new Ge({map:Sr("POLICE","#f2f4f6","#14213d","SEATTLE"),roughness:.4});for(const R of[1.03,-1.03]){const D=new De(new nn(2.5,.78),v);D.position.set(-.15,.72,R),R<0&&(D.rotation.y=Math.PI),n.add(D),We(n,at(4.6,.14,.03),Ca(1920728),0,.36,R)}const C=new ot({color:15659766});We(n,rt(1.5,.12,1.72,.05),C,1.62,1.2,0,-.07),We(n,at(.1,.5,1.66),C,2.54,.7,0),We(n,at(.1,.22,1.7),new ot({color:1920728}),2.56,.42,0);const P=new ot({map:Sr("POLICE","#f2f4f6","#14213d")}),L=new De(new nn(1.55,.46),P);L.position.set(2.63,1.02,0),L.rotation.y=Math.PI/2,n.add(L),Yn??(Yn=Fr());for(const R of[.64,-.64]){const D=new $i(new _i({map:Yn,color:16773828,transparent:!0,opacity:.75,blending:Zn,depthWrite:!1}));D.position.set(2.72,.86,R),D.scale.setScalar(1.7),n.add(D)}for(const R of[.55,-.55])We(n,Vt(.06,.06,.85,8),it.trim,2.78,.62,R);for(const R of[.42,.82]){const D=We(n,Vt(.06,.06,1.3,8),it.trim,2.78,R,0);D.rotation.x=Math.PI/2}We(n,rt(.5,.14,1.7,.05),it.trim,a.x-.08,c+a.h/2+.18,0);const w=We(n,rt(.56,.4,.82,.07),new Ge({color:3342336,emissive:16719904,emissiveIntensity:.3}),a.x-.08,c+a.h/2+.34,.42),M=We(n,rt(.56,.4,.82,.07),new Ge({color:51,emissive:2250239,emissiveIntensity:.3}),a.x-.08,c+a.h/2+.3,-.42);Yn??(Yn=Fr());const y=(R,D)=>{const N=new $i(new _i({map:Yn,color:R,transparent:!0,opacity:0,blending:Zn,depthWrite:!1}));return N.position.set(a.x-.08,c+a.h/2+.34,D),N.scale.setScalar(4.2),n.add(N),N};t.userData.red=w,t.userData.blue=M,t.userData.redGlow=y(16722474,.42),t.userData.blueGlow=y(2776319,-.42);const T=new De(new tn(7.5,24),new ot({color:16719904,transparent:!0,opacity:0,depthWrite:!1}));T.rotation.x=-Math.PI/2,T.position.y=.09,t.add(T),t.userData.glow=T}const m=new De(new tn(3.3,24),new ot({color:0,transparent:!0,opacity:.74,depthWrite:!1}));m.rotation.x=-Math.PI/2,m.position.y=.04,m.scale.set(1.18,.5,1),t.add(m);const u=At(64,256,v=>{const C=v.createLinearGradient(0,0,0,256);C.addColorStop(0,"rgba(255,255,255,0.85)"),C.addColorStop(1,"rgba(255,255,255,0)"),v.fillStyle=C,v.fillRect(0,0,64,256);const P=v.createLinearGradient(0,0,64,0);P.addColorStop(0,"rgba(0,0,0,1)"),P.addColorStop(.5,"rgba(0,0,0,0)"),P.addColorStop(1,"rgba(0,0,0,1)"),v.globalCompositeOperation="destination-out",v.fillStyle=P,v.fillRect(0,0,64,256)}),g=(v,C,P,L)=>{const w=new De(new nn(1.5,P),new ot({map:u,color:v,transparent:!0,opacity:L,blending:Zn,depthWrite:!1}));return w.rotation.x=-Math.PI/2,w.rotation.z=C<0?Math.PI:0,w.position.set(C,.1,0),w.renderOrder=4,t.add(w),w};g(16722474,-8.5,15,x?.55:.42),g(16767392,9.5,17,x?.5:.38);const E=new De(new tn(7,24),new ot({color:16768922,transparent:!0,opacity:x?.17:.14,depthWrite:!1}));return E.rotation.x=-Math.PI/2,E.position.set(9.5,.06,0),E.scale.set(1.7,.55,1),t.add(E),t}const gn=new Map;function Wg(i,e){const t=c=>_n(c.map(l=>l.index?l.toNonIndexed():l)),n=new Xt,s=new Xt;n.add(s);const r=`light${e}`;if(!gn.has(r)){const c=e===2||e===3,l=e===3?1.7:e===2?2.9:e===1?2.7:2.5,h=e===3?1.25:e===4?.85:-.38,f=c?.8:.56;gn.set(r,t([rt(5.05,.54,1.94,.17).clone().translate(0,.52,0),rt(4.7,.32,1.86,.15).clone().translate(-.05,.86,0),rt(1.75,.17,1.7,.08).clone().translate(1.62,.98,0),rt(l*.74,.11,1.46,.05).clone().translate(h-.1,1.06+f,0),...e===3?[rt(2.9,1.15,1.94,.14).clone().translate(-.95,1.42,0)]:[],...e===4?[at(1.9,.5,.12).clone().translate(-1.45,1.05,.92),at(1.9,.5,.12).clone().translate(-1.45,1.05,-.92)]:[]])),gn.set(r+"glass",t([rt(l,f,1.68,.2).clone().translate(h,1+f/2,0)])),gn.set(r+"trim",t([rt(.34,.42,1.98,.14).clone().translate(2.42,.5,0),rt(.3,.42,1.98,.14).clone().translate(-2.42,.52,0),at(4.3,.16,2.06).clone().translate(0,.3,0),...[1.62,-1.62].flatMap(d=>[.98,-.98].map(p=>Vt(.4,.4,.3,18).clone().rotateX(Math.PI/2).translate(d,.4,p)))])),gn.set(r+"lights",t([at(.1,.17,.44).clone().translate(2.58,.86,.64),at(.1,.17,.44).clone().translate(2.58,.86,-.64)])),gn.set(r+"tails",t([at(.1,.15,.5).clone().translate(-2.56,.84,.64),at(.1,.15,.5).clone().translate(-2.56,.84,-.64),at(.08,.07,1.5).clone().translate(-2.57,.93,0)]))}const o=(c,l)=>{const h=new De(c,l);return h.castShadow=!0,s.add(h),h};o(gn.get(r),Ca(i)),o(gn.get(r+"glass"),it.glass),o(gn.get(r+"trim"),it.trim),o(gn.get(r+"lights"),it.head),o(gn.get(r+"tails"),it.tail);const a=new De(new tn(3.3,20),new ot({color:0,transparent:!0,opacity:.66,depthWrite:!1}));return a.rotation.x=-Math.PI/2,a.position.y=.04,a.scale.set(1.18,.5,1),n.add(a),n.userData.spins=[],n.userData.steers=[],n.userData.shell=s,n.userData.blurDiscs=[],n}function Lo(i,e,t,n=0){const s=i.userData.spins;if(s)for(const a of s)a.rotation.z-=e*t/.4;const r=i.userData.blurDiscs;if(r)for(const a of r)a.material.opacity=Math.min(.62,Math.max(0,(Math.abs(e)-11)/42));const o=i.userData.steers;if(o)for(const a of o)a.rotation.y=n}class Xg{constructor(e){ze(this,"renderer");ze(this,"scene",new of);ze(this,"camera");ze(this,"isoCam",new Ja(-1,1,1,-1,1,5200));ze(this,"chaseCam",new Jt(58,1,.5,4200));ze(this,"camMode",new URLSearchParams(location.search).get("cam")==="chase"?"chase":"iso");ze(this,"viewH",188);ze(this,"homeOcclude",!1);ze(this,"mirrorVisible",!1);ze(this,"isoHide",[]);ze(this,"playerRing");ze(this,"skyMesh");ze(this,"introDim");ze(this,"playerCar");ze(this,"policeCars",[]);ze(this,"trafficCars",[]);ze(this,"cones",[]);ze(this,"exitGroup",new Xt);ze(this,"sun");ze(this,"camHeading",0);ze(this,"introT",0);ze(this,"streaks");ze(this,"smoke");ze(this,"smokeData");ze(this,"frame",0);ze(this,"fps",0);ze(this,"buildingMeshes",[]);ze(this,"policeLight",new Jl(16719904,0,130,1.5));ze(this,"policeLight2",new Jl(2250239,0,130,1.5));ze(this,"policeWash");ze(this,"mirrorCam",new Jt(34,198/108,.5,900));ze(this,"hemi");ze(this,"mirrorEnabled",!0);ze(this,"mirrorRect",{x:0,y:0,w:198,h:108});ze(this,"mirrorHide",[]);ze(this,"signalLights",null);ze(this,"signalAt",-1);ze(this,"drawCalls",0);ze(this,"prevSpeed",0);ze(this,"camBackSmooth",et.cameraBack);ze(this,"fxObjects",[]);ze(this,"effectsOn",!0);ze(this,"fogSprites",[]);ze(this,"lampPts",[]);ze(this,"playerPin",new Xt);ze(this,"guideChevrons",[]);ze(this,"junctionArrow");ze(this,"routeLine",new Xt);ze(this,"routeKey","");this.renderer=new zg({canvas:e,antialias:!0,powerPreference:"high-performance"}),this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.75)),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=Ic,this.renderer.shadowMap.autoUpdate=!1,this.renderer.toneMapping=Nc,this.renderer.toneMappingExposure=1.36,this.camera=this.camMode==="iso"?this.isoCam:this.chaseCam,this.scene.fog=new Va(4014688,780,2600),this.scene.background=new Ue(2568782);const t=At(1024,512,u=>{const g=u.createLinearGradient(0,0,0,512);g.addColorStop(0,"#0a1122"),g.addColorStop(.3,"#22335c"),g.addColorStop(.44,"#5d5570"),g.addColorStop(.495,"#d07f42"),g.addColorStop(.52,"#6e4a38"),g.addColorStop(.58,"#241c18"),g.addColorStop(1,"#100d0b"),u.fillStyle=g,u.fillRect(0,0,1024,512);let E=4242;const v=()=>(E=E*16807%2147483647,E/2147483647);for(let P=0;P<420;P++){const L=v()*200;u.fillStyle=`rgba(255,255,255,${(1-L/210)*(.25+v()*.65)})`,u.fillRect(v()*1024,L,v()<.12?2.4:1.3,1.3)}for(let P=0;P<26;P++){const L=120+v()*120,w=180+v()*420,M=v()*1024,y=u.createRadialGradient(M,L,4,M,L,w/2);y.addColorStop(0,`rgba(38,34,58,${.34+v()*.3})`),y.addColorStop(1,"rgba(38,34,58,0)"),u.fillStyle=y,u.beginPath(),u.ellipse(M,L,w/2,13+v()*16,0,0,7),u.fill(),u.fillStyle=`rgba(255,150,80,${.1+v()*.14})`,u.beginPath(),u.ellipse(M,L+12,w/2.4,5,0,0,7),u.fill()}const C=u.createRadialGradient(790,88,4,790,88,46);C.addColorStop(0,"rgba(240,246,255,0.95)"),C.addColorStop(.32,"rgba(220,232,255,0.85)"),C.addColorStop(.4,"rgba(190,210,255,0.18)"),C.addColorStop(1,"rgba(190,210,255,0)"),u.fillStyle=C,u.beginPath(),u.arc(790,88,46,0,7),u.fill()}),n=At(512,256,u=>{const g=u.createLinearGradient(0,0,0,256);g.addColorStop(0,"#16233f"),g.addColorStop(.42,"#4a5a86"),g.addColorStop(.5,"#e8955a"),g.addColorStop(.56,"#3a2e28"),g.addColorStop(1,"#0c0e12"),u.fillStyle=g,u.fillRect(0,0,512,256);const E=["#ff2e88","#22d3ee","#ffb020","#2effa8","#ffd98c","#7c5cff"];let v=777;const C=()=>(v=v*16807%2147483647,v/2147483647);for(let P=0;P<90;P++)u.fillStyle=E[P%E.length],u.globalAlpha=.35+C()*.6,u.fillRect(C()*512,118+C()*26,3+C()*16,2+C()*5);u.globalAlpha=1});n.mapping=Cr,this.scene.environment=n,this.scene.environmentIntensity=.62;const s=new De(new qn(2600,24,16),new ot({map:t,side:qt,fog:!1}));this.skyMesh=s,this.scene.add(s);const r=tt.bounds;this.introDim=new De(new nn(4600,4600),new ot({color:395798,transparent:!0,opacity:.42,depthWrite:!1,fog:!1})),this.introDim.rotation.x=-Math.PI/2,this.introDim.position.set((r.minX+r.maxX)/2,30,5.800000000000011/2),this.introDim.renderOrder=990,this.introDim.visible=!1,this.scene.add(this.introDim);const o=new jf(11060464,3812380,1.5);this.hemi=o,this.scene.add(o),this.sun=new td(16754784,2.9),this.sun.castShadow=!0,this.sun.shadow.mapSize.set(1024,1024);const a=this.sun.shadow.camera;a.left=-185,a.right=185,a.top=185,a.bottom=-185,a.far=1500,this.sun.shadow.bias=-2e-4,this.sun.shadow.normalBias=.9,this.sun.shadow.radius=5,this.scene.add(this.sun,this.sun.target),this.buildCity(),this.scene.add(this.policeLight,this.policeLight2),this.policeWash=new De(new tn(30,32),new ot({color:16719904,transparent:!0,opacity:0,depthWrite:!1})),this.policeWash.rotation.x=-Math.PI/2,this.policeWash.position.y=.14,this.scene.add(this.policeWash),this.playerCar=bc(16233728,{taxi:!0}),this.scene.add(this.playerCar),this.playerRing=new De(new xi(4.6,.22,8,40),new ot({color:16766826,transparent:!0,opacity:.95,depthTest:!1,fog:!1})),this.playerRing.rotation.x=Math.PI/2,this.playerRing.renderOrder=990,this.scene.add(this.playerRing);const c=new De(new xi(21,3.6,10,44),new ot({color:16766826,fog:!1,depthTest:!1}));c.rotation.x=Math.PI/2,c.position.y=1.2;const l=new De(new Bt(9.5,9.5,2,28),new ot({color:16233728,fog:!1,depthTest:!1}));l.position.y=1.2,c.renderOrder=999,l.renderOrder=999;const h=new $i(new _i({map:Ec("YOU","#0a0d14","#ffffff","#ffd76a"),transparent:!0,depthTest:!1,fog:!1}));h.scale.set(150,60,1),h.position.y=66,h.name="youLabel",h.renderOrder=999,this.playerPin.add(c,l,h),this.playerPin.visible=!1,this.scene.add(this.playerPin);const f=140,d=new Float32Array(f*6);for(let u=0;u<f;u++){const g=Math.random()*Math.PI*2,E=14+Math.random()*42,v=Math.cos(g)*E,C=Math.random()*16+1,P=Math.sin(g)*E;d.set([v,C,P,v,C,P+3.2],u*6)}const p=new Ct;p.setAttribute("position",new Yt(d,3)),this.streaks=new pf(p,new nh({color:13624575,transparent:!0,opacity:0})),this.scene.add(this.streaks),this.smokeData=new Float32Array(720);const _=new Ct;_.setAttribute("position",new Yt(this.smokeData,3)),this.smoke=new mf(_,new ih({color:14212582,size:2.6,transparent:!0,opacity:.4,depthWrite:!1})),this.scene.add(this.smoke);const x=new As;x.moveTo(3.1,0),x.lineTo(-1.5,2.2),x.lineTo(-.3,0),x.lineTo(-1.5,-2.2),x.closePath();const m=new Ji(x);m.rotateX(-Math.PI/2);for(let u=0;u<6;u++){const g=new De(m,new ot({color:3080074,transparent:!0,opacity:.7,depthWrite:!1}));g.position.y=.22,g.renderOrder=6,g.visible=!1,this.scene.add(g),this.guideChevrons.push(g)}this.junctionArrow=new De(m,new ot({color:3080074,transparent:!0,opacity:.95,depthWrite:!1,depthTest:!1})),this.junctionArrow.scale.setScalar(3.4),this.junctionArrow.position.y=1.4,this.junctionArrow.renderOrder=996,this.junctionArrow.visible=!1,this.scene.add(this.junctionArrow),this.routeLine.visible=!1,this.scene.add(this.routeLine),this.resize()}setEffects(e){this.effectsOn=e;for(const t of this.fxObjects)t.visible=e;this.sun.castShadow=e}buildCity(){const e=tt.bounds,t=new De(new nn(5200,5200),new Ge({color:863306,metalness:.85,roughness:.18}));t.rotation.x=-Math.PI/2,t.position.set(-900,-.6,0),this.scene.add(t);const n=new De(new nn(3400,3400),new Ge({color:2896184,roughness:.95}));n.rotation.x=-Math.PI/2,n.position.set((e.minX+e.maxX)/2,-.08,5.800000000000011/2),n.receiveShadow=!0,this.scene.add(n);const s=new Ge({color:2050604,roughness:1});for(const Z of tt.details.parks){const X=new As;Z[0].forEach((me,ve)=>{if(ve%2===0){const A=me,S=Z[0][ve+1];ve===0?X.moveTo(A,S):X.lineTo(A,S)}});const W=new De(new Ji(X),s);W.rotation.x=-Math.PI/2,W.position.y=.02,W.receiveShadow=!0,this.scene.add(W)}const r=kg(),o=new Ge({...r,normalScale:new fe(.7,.7),roughness:1,envMapIntensity:.35,side:Pt}),a=Sc(),c=new Qi({...a,normalScale:new fe(.55,.55),metalness:.32,roughness:1,clearcoat:.65,clearcoatRoughness:.32,envMapIntensity:1.15,side:Pt}),l=At(64,128,Z=>{Z.fillStyle="#ffffff",Z.fillRect(0,0,64,128);let X=31337;const W=()=>(X=X*16807%2147483647,X/2147483647);Z.fillStyle="rgba(30,32,38,0.85)";for(let me=0;me<260;me++)Z.fillRect(W()*64,W()*128,2+W()*7,1.6+W()*4)}),h=new Ge({color:16111466,map:l,roughness:.55,emissive:6967816,emissiveIntensity:.35,side:Pt}),f=new Ge({color:14673646,map:l,transparent:!0,opacity:.82,roughness:.55,emissive:3752526,emissiveIntensity:.3,side:Pt}),d=[],p=[],_=[],x=[],m=[],u=Z=>Z==="primary"?24:Z==="secondary"?20:16;for(const Z of tt.edges){const X=Tt.get(Z.from),W=Tt.get(Z.to),me=u(Z.roadClass);d.push(Yi(Ot(X.x,X.y),Ot(W.x,W.y),me+5,.03)),p.push(Yi(Ot(X.x,X.y),Ot(W.x,W.y),me,.07));{const B=Math.hypot(W.x-X.x,W.y-X.y),V=(W.x-X.x)/B,te=(W.y-X.y)/B;for(const Y of[-(me/2+.55),me/2+.55])m.push(Yi(Ot(X.x-te*Y,X.y+V*Y),Ot(W.x-te*Y,W.y+V*Y),.6,.055))}const ve=Math.hypot(W.x-X.x,W.y-X.y),A=(W.x-X.x)/ve,S=(W.y-X.y)/ve;for(let B=7;B<ve-5;B+=11){const V=X.x+A*B,te=X.y+S*B;_.push(Yi(Ot(V-A*2.2,te-S*2.2),Ot(V+A*2.2,te+S*2.2),.42,.1));for(const Y of[-me/4,me/4]){const we=V-S*Y,de=te+A*Y;x.push(Yi(Ot(we-A*2.6,de-S*2.6),Ot(we+A*2.6,de+S*2.6),.26,.1))}}}const g=new Ge({color:11045166,map:l,roughness:.7,side:Pt});for(const[Z,X]of[[d,o],[p,c],[_,h],[x,f],[m,g]]){const W=new De(_n(Z),X);W.receiveShadow=!0,this.scene.add(W)}const E=new Qi({...Sc(),normalScale:new fe(.55,.55),metalness:.32,roughness:1,clearcoat:.65,clearcoatRoughness:.32,envMapIntensity:1.15}),v=tt.nodes.map(Z=>{const X=new tn(11.5,28);return X.rotateX(-Math.PI/2),X.translate(Z.x,.075,-Z.y),X}),C=new De(_n(v),E);C.receiveShadow=!0,this.scene.add(C);const L=[["#8a6a52",11,.13,.052,"brick"],["#3d5875",23,.15,.05,"glass"],["#7d5a48",37,.15,.05,"brick"],["#8d8272",41,.12,.054,"stone"],["#2f4a63",53,.16,.048,"glass"],["#6d6257",67,.16,.052,"stone"],["#96684e",71,.11,.05,"brick"],["#46586b",83,.19,.05,"glass"],["#7a6f63",97,.14,.053,"stone"],["#5d4a3e",103,.17,.049,"brick"]].map(([Z,X,W,me,ve])=>Hg(Z,X,W,me,ve)),w=[qi(201,"#b91c1c"),qi(211,"#0e7490"),qi(223,"#b45309"),qi(239,"#14532d"),qi(251,"#6d28d9"),qi(263,"#9a3412")],M=w.map(()=>[]),y=[],T=[],R=new Ge({map:Gg(),color:7831694,roughness:.95});R.map.repeat.set(.04,.04);const D=new lt,N=Z=>(Z*2654435761>>>0)/4294967296;tt.details.buildings.forEach(([Z,X],W)=>{let me=0,ve=0;const A=Z.length/2;for(let ie=0;ie<Z.length;ie+=2)me+=Z[ie]/A,ve+=Z[ie+1]/A;const S=ie=>Z.map((ue,Me)=>Me%2===0?me+(ue-me)*ie:ve+(ue-ve)*ie),B=ie=>{const ue=new As;for(let Me=0;Me<ie.length;Me+=2){const le=ie[Me],ne=ie[Me+1];Me===0?ue.moveTo(le,ne):ue.lineTo(le,ne)}return ue},V=S(.72),te=B(V),Y=Math.min(150,10+X*3.4),we=new di(te,{depth:Y,bevelEnabled:!1});we.rotateX(-Math.PI/2);const de=L[Math.floor(N(W)*L.length)].clone();de.color.setHSL(.07+N(W+500)*.12,.05+N(W+900)*.1,.8+N(W+1300)*.3);const Te=R.clone();Te.color.setHSL(.6,.08,.34+N(W+2100)*.22);const Ae=new De(we,[Te,de]);Ae.castShadow=!0,Ae.receiveShadow=!0,this.scene.add(Ae);let ce=1e9,_e=-1e9,Ne=1e9,Re=-1e9;for(let ie=0;ie<V.length;ie+=2)ce=Math.min(ce,V[ie]),_e=Math.max(_e,V[ie]),Ne=Math.min(Ne,V[ie+1]),Re=Math.max(Re,V[ie+1]);this.buildingMeshes.push({mesh:Ae,mats:[Te,de],minX:ce,maxX:_e,minY:Ne,maxY:Re,height:Y});const xe=new di(B(S(.745)),{depth:4.4,bevelEnabled:!1});xe.rotateX(-Math.PI/2),M[Math.floor(N(W+77)*w.length)].push(xe);const Xe=new Ji(B(S(.745)));if(Xe.rotateX(-Math.PI/2),Xe.translate(0,4.46,0),T.push(Xe),X>=14){const ie=8+N(W+31)*16,ue=new di(B(S(.5)),{depth:ie,bevelEnabled:!1});ue.rotateX(-Math.PI/2),ue.translate(0,Y,0);const Me=de.clone(),le=R.clone();le.color.copy(Te.color);const ne=new De(ue,[le,Me]);ne.castShadow=!0,this.scene.add(ne),this.buildingMeshes.push({mesh:ne,mats:[le,Me],minX:ce,maxX:_e,minY:Ne,maxY:Re,height:Y+ie})}{const ie=new di(B(S(.755)),{depth:1.15,bevelEnabled:!1});if(ie.rotateX(-Math.PI/2),ie.translate(0,Y-1.15,0),y.push(ie),X>=12){const ue=new di(B(S(.74)),{depth:.8,bevelEnabled:!1});ue.rotateX(-Math.PI/2),ue.translate(0,Y*.55,0),y.push(ue)}}const F=new Ji(te);F.rotateX(-Math.PI/2),F.translate(0,Y+.06,0)}),M.forEach((Z,X)=>{if(!Z.length)return;const W=new De(_n(Z),w[X]);this.scene.add(W),this.mirrorHide.push(W)});const O=new De(_n(T),new Ge({color:2304048,roughness:.95}));this.scene.add(O),this.mirrorHide.push(O);const G=new De(_n(y),new Ge({color:9274488,roughness:.85,envMapIntensity:.4}));G.castShadow=!0,this.scene.add(G),this.mirrorHide.push(G),this.isoHide.push(G);const q=new ft(new ti(6,3,5),new Ge({color:16777215,roughness:.9}),tt.details.buildings.length*2),z=[4870752,6116936,4147778,6508618,4608875].map(Z=>new Ue(Z)),K=new ft(new Bt(2.6,3,6.5,12),new Ge({color:7031347,roughness:.9}),Math.ceil(tt.details.buildings.length/4));let ae=0;tt.details.buildings.forEach(([Z,X],W)=>{let me=0,ve=0;const A=Z.length/2;for(let V=0;V<Z.length;V+=2)me+=Z[V]/A,ve+=Z[V+1]/A;const S=Math.min(150,10+X*3.4),B=new En().setFromEuler(new Wt(0,N(W+7)*Math.PI,0));for(let V=0;V<2;V++){const te=V===0?.8+N(W+13)*.9:.35+N(W+17)*.55;D.compose(new I(me+(N(W+V*3)-.5)*9,S+1.5*te,-ve+(N(W+V*5+2)-.5)*9),B,new I(te,te,te)),q.setMatrixAt(W*2+V,D),q.setColorAt(W*2+V,z[Math.floor(N(W+V)*z.length)])}W%4===0&&ae<K.count&&(D.makeTranslation(me+4,S+3.4,-ve-3),K.setMatrixAt(ae++,D))}),K.count=ae,this.scene.add(q,K),this.mirrorHide.push(q,K);const ge=tt.details.trees,Oe=new ft(new Cs(2.7,2),new Ge({color:16777215,roughness:1,flatShading:!0}),ge.length),qe=new ft(new Cs(1.8,2),new Ge({color:16777215,roughness:1,flatShading:!0}),ge.length),Je=new ft(new Bt(.2,.34,4.2,7),new Ge({color:4864038,roughness:1}),ge.length),Ze=[2382899,3042106,1919532,3832386,7035434].map(Z=>new Ue(Z));ge.forEach(([Z,X],W)=>{const me=.85+N(W+3)*.55,ve=new En().setFromEuler(new Wt(0,N(W)*6.3,0));D.compose(new I(Z,6.1*me,-X),ve,new I(me,me*1.12,me)),Oe.setMatrixAt(W,D),Oe.setColorAt(W,Ze[Math.floor(N(W+9)*Ze.length)]),D.compose(new I(Z+(N(W+5)-.5)*1.6,8*me,-X+(N(W+6)-.5)*1.6),ve,new I(me,me,me)),qe.setMatrixAt(W,D),qe.setColorAt(W,Ze[Math.floor(N(W+21)*Ze.length)]),D.makeTranslation(Z,2.1,-X),Je.setMatrixAt(W,D)}),Oe.castShadow=!0,this.scene.add(Oe,qe,Je);const j=tt.details.lamps,oe=new ft(new Bt(.14,.18,8.5,6),new Ge({color:2896184,metalness:.7,roughness:.4}),j.length),Ee=new ft(new qn(.55,12,10),new Ge({color:16769704,emissive:16761707,emissiveIntensity:3.4}),j.length),Ie=new ft(new tn(11,24),new ot({color:16760430,transparent:!0,opacity:.14,depthWrite:!1}),j.length);j.forEach(([Z,X],W)=>{D.makeTranslation(Z,4.25,-X),oe.setMatrixAt(W,D),D.makeTranslation(Z,8.6,-X),Ee.setMatrixAt(W,D),D.makeRotationX(-Math.PI/2).setPosition(Z,.12,-X),Ie.setMatrixAt(W,D)}),this.scene.add(oe,Ee,Ie);const be=[16723592,2282478,16756768,8150271,3080104],je=tt.details.pois.slice(0,46),ut=new ft(at(5.5,1.5,.3),new ot({color:16777215}),je.length),U=new ft(new tn(9,20),new ot({color:16777215,transparent:!0,opacity:.1,depthWrite:!1}),je.length);{const Z=new lt,X=new En,W=new Wt;je.forEach(([me,ve],A)=>{X.setFromEuler(W.set(0,A*.7%Math.PI,0)),Z.compose(new I(me,6.5+A%4,-ve),X,new I(1,1,1)),ut.setMatrixAt(A,Z),ut.setColorAt(A,new Ue(be[A%be.length])),X.setFromEuler(W.set(-Math.PI/2,0,0)),Z.compose(new I(me,.13,-ve),X,new I(1,1,1)),U.setMatrixAt(A,Z),U.setColorAt(A,new Ue(be[A%be.length]))})}this.scene.add(ut,U),this.mirrorHide.push(ut,U),this.buildFurniture(u),this.buildProps(u),this.buildLandmarks();const re=new De(new Bt(14,22,320,24,1,!0),new ot({color:3080074,transparent:!0,opacity:.34,side:Pt,depthWrite:!1,fog:!1,depthTest:!1}));re.position.y=150,re.renderOrder=998,re.name="beam",this.exitGroup.add(re);const se=new De(new Bt(3.2,5,300,16,1,!0),new ot({color:14221289,transparent:!0,opacity:.5,side:Pt,depthWrite:!1,fog:!1,depthTest:!1}));se.position.y=150,se.renderOrder=998,se.name="beamCore",this.exitGroup.add(se);for(const[Z,X,W,me]of[["ring1",9.5,.7,.6],["ring2",14,.55,.6]]){const ve=new De(new xi(X,W,10,44),new ot({color:3080074,transparent:!0,opacity:.95,fog:!1,depthTest:!1}));ve.rotation.x=Math.PI/2,ve.position.y=me,ve.name=Z,ve.renderOrder=997,this.exitGroup.add(ve)}const ee=new De(new Ya(4.2),new Ge({color:668441,emissive:3080074,emissiveIntensity:2.8}));ee.position.y=20,ee.name="gem",this.exitGroup.add(ee);const Q=new $i(new _i({map:Ec("EXIT","#04331a","#ffffff","#2eff8a"),transparent:!0,depthTest:!1,fog:!1}));Q.scale.set(118,47,1),Q.position.y=132,Q.name="exitLabel",Q.renderOrder=999,this.exitGroup.add(Q),this.scene.add(this.exitGroup)}buildFurniture(e){const t=new lt,n=new En,s=new Wt,r=new I(1,1,1),o=(T,R,D,N,O,G=0)=>{n.setFromEuler(s.set(0,G,0)),t.compose(new I(D,N,O),n,r),T.setMatrixAt(R,t)},a=[],c=[],l=[];let h=7;const f=()=>(h=h*16807%2147483647,h/2147483647);for(const T of tt.edges){const R=Tt.get(T.from),D=Tt.get(T.to),N=e(T.roadClass),O=Math.hypot(D.x-R.x,D.y-R.y),G=(D.x-R.x)/O,q=(D.y-R.y)/O;for(const[z,K,ae,ge]of[[R.x,R.y,G,q],[D.x,D.y,-G,-q]]){const Oe=z+ae*14.5,qe=K+ge*14.5;for(let Je=-2;Je<=2;Je++){const Ze=-ge,j=ae;a.push(Yi(Ot(Oe+Ze*(Je*(N/5.4)-N/11),qe+j*(Je*(N/5.4)-N/11)),Ot(Oe+Ze*(Je*(N/5.4)+N/11),qe+j*(Je*(N/5.4)+N/11)),2.6,.11))}}for(let z=30;z<O-24;z+=56){const K=Math.floor(z/56)%2===0?1:-1;c.push({x:R.x+G*z-q*K*(N/2+2.6),y:R.y+q*z+G*K*(N/2+2.6),ang:Math.atan2(q,G)})}for(let z=24;z<O-20;z+=47){if(f()<.45)continue;const K=f()>.5?1:-1;l.push({x:R.x+G*z-q*K*(N/2+3.4),y:R.y+q*z+G*K*(N/2+3.4),ang:Math.atan2(q,G)})}}const d=new De(_n(a),new ot({color:15265266,transparent:!0,opacity:.5,side:Pt}));this.scene.add(d);const p=new Ge({color:2896184,metalness:.7,roughness:.4}),_=new ft(Vt(.13,.18,8.6,6),p,c.length),x=new ft(at(3.4,.14,.14),p,c.length),m=new ft(new qn(.62,10,8),new Ge({color:16769704,emissive:16761707,emissiveIntensity:3.2}),c.length),u=new ft(new tn(10,20),new ot({color:16760430,transparent:!0,opacity:.12,depthWrite:!1}),c.length);c.forEach((T,R)=>{o(_,R,T.x,4.3,-T.y);const D=Math.cos(T.ang+Math.PI/2),N=Math.sin(T.ang+Math.PI/2),O=D*-T.x+N*-T.y>0?1:-1;o(x,R,T.x+D*O*1.6,8.55,-(T.y+N*O*1.6),-T.ang-Math.PI/2),o(m,R,T.x+D*O*3.2,8.45,-(T.y+N*O*3.2)),n.setFromEuler(s.set(-Math.PI/2,0,0)),t.compose(new I(T.x+D*O*3.2,.12,-(T.y+N*O*3.2)),n,r),u.setMatrixAt(R,t)}),this.scene.add(_,x,m,u),this.lampPts=c;const g=tt.details.signals,E=new ft(Vt(.12,.16,6.4,6),p,g.length),v=new ft(rt(.55,1.5,.55,.08),it.trim,g.length);this.signalLights=new ft(new qn(.19,10,8),new ot({color:16777215}),g.length*3),g.forEach(([T,R],D)=>{const N=T,O=R;o(E,D,N,3.2,-O),o(v,D,N,6.6,-O,D*.9);for(let G=0;G<3;G++)o(this.signalLights,D*3+G,N+Math.sin(D*.9)*.3,7.05-G*.45,-O-Math.cos(D*.9)*.3)}),this.scene.add(E,v,this.signalLights);const C=new ft(rt(2.6,.55,.08,.03),new Ge({color:16777215,roughness:.5}),tt.nodes.length),P=new ft(Vt(.07,.09,3.4,6),p,tt.nodes.length),L=new ft(Vt(.16,.18,.95,8),new Ge({color:3752268,metalness:.6,roughness:.4,emissive:16766826,emissiveIntensity:.25}),tt.nodes.length*4),w=[new Ue(1332013),new Ue(1981023),new Ue(15265266)];tt.nodes.forEach((T,R)=>{const D=11+R%3,N=11-R%4;o(P,R,T.x+D,1.7,-(T.y+N)),o(C,R,T.x+D,3.3,-(T.y+N),R*.65),C.setColorAt(R,w[R%3]);for(let O=0;O<4;O++){const G=O/4*Math.PI*2+.4;o(L,R*4+O,T.x+Math.cos(G)*12.5,.48,-(T.y+Math.sin(G)*12.5))}}),this.scene.add(C,P,L);const M=new ft(rt(2.6,.75,1.1,.08),new Ge({color:4866616,roughness:.9}),l.length),y=new ft(new Cs(.85,1),new Ge({color:2779962,roughness:1}),l.length);l.forEach((T,R)=>{o(M,R,T.x,.38,-T.y,-T.ang),o(y,R,T.x,1.05,-T.y,R*1.3)}),y.castShadow=!0,this.scene.add(M,y)}buildProps(e){const t=new lt,n=new En,s=new Wt,r=new I(1,1,1);let o=20261231;const a=()=>(o=o*16807%2147483647,o/2147483647),c=(R,D,N,O,G,q)=>{n.setFromEuler(s.set(0,q,0)),t.compose(new I(N,G,-O),n,r),R.setMatrixAt(D,t)},l=_n([rt(4.75,.55,1.9,.16).clone().translate(0,.54,0),rt(4.4,.3,1.82,.14).clone().translate(-.05,.86,0),rt(1.6,.16,1.68,.07).clone().translate(1.55,.98,0)]),h=_n([rt(2.35,.54,1.64,.18).clone().translate(-.35,1.27,0)]),f=_n([1.55,-1.55].flatMap(R=>[.92,-.92].map(D=>Vt(.39,.39,.28,16).clone().rotateX(Math.PI/2).translate(R,.39,D)))),d=[];for(const R of tt.edges){const D=Tt.get(R.from),N=Tt.get(R.to),O=e(R.roadClass),G=Math.hypot(N.x-D.x,N.y-D.y),q=(N.x-D.x)/G,z=(N.y-D.y)/G;for(let K=30;K<G-28;K+=12.5+a()*16){if(a()<.42)continue;const ae=a()>.5?1:-1,ge=O/2-1.55;if(d.push({x:D.x+q*K-z*ae*ge,y:D.y+z*K+q*ae*ge,heading:Math.atan2(z,q)+(ae>0?0:Math.PI)}),d.length>=170)break}if(d.length>=170)break}const p=new ft(l,new Qi({color:16777215,metalness:.42,roughness:.26,clearcoat:1,clearcoatRoughness:.16,envMapIntensity:1.25}),d.length),_=new ft(h,it.glass,d.length),x=new ft(f,it.tyre,d.length),m=[12107462,3030354,7219754,2573365,5002334,8020536,2303532,9081500,3756142,6172485].map(R=>new Ue(R));d.forEach((R,D)=>{c(p,D,R.x,R.y,0,R.heading),c(_,D,R.x,R.y,0,R.heading),c(x,D,R.x,R.y,0,R.heading),p.setColorAt(D,m[Math.floor(a()*m.length)])}),p.castShadow=!0,this.scene.add(p,_,x);const u=_n([Vt(.17,.21,.72,10).clone().translate(0,.36,0),new qn(.19,10,8).translate(0,.78,0),Vt(.09,.09,.5,8).clone().rotateZ(Math.PI/2).translate(0,.55,0)]),g=new ft(u,new Ge({color:11739931,roughness:.5,envMapIntensity:.7}),tt.nodes.length),E=new ft(rt(.58,.85,.52,.05),new Ge({color:16777215,roughness:.55,envMapIntensity:.6}),tt.nodes.length),v=[1920728,12131356,947344,14251782,3621201].map(R=>new Ue(R));tt.nodes.forEach((R,D)=>{c(g,D,R.x+12.5,R.y-12.5,0,D*1.1),c(E,D,R.x-12.5,R.y+12.5,.43,D*.8),E.setColorAt(D,v[D%v.length])}),this.scene.add(g,E);const C=[["CAFE","#ff2e88"],["BAR","#22d3ee"],["HOTEL","#ffb020"],["DINER","#2effa8"],["24H","#7c5cff"],["PARK","#ffd76a"]],P=tt.details.pois;C.forEach(([R,D],N)=>{const O=At(96,320,z=>{z.fillStyle="#0a0d14",z.fillRect(0,0,96,320),z.strokeStyle=D,z.lineWidth=6,z.strokeRect(5,5,86,310),z.fillStyle=D,z.font="900 52px Arial",z.textAlign="center",R.split("").forEach((K,ae)=>z.fillText(K,48,62+ae*56))}),G=P.filter((z,K)=>K%C.length===N).slice(0,12),q=new ft(new nn(1.55,5.2),new ot({map:O,side:Pt,fog:!1}),G.length);G.forEach(([z,K],ae)=>c(q,ae,z,K,6.4,a()*Math.PI)),this.scene.add(q),this.mirrorHide.push(q)});const L=new Nr(4.6,8.4,18,1,!0),w=new ft(L,new ot({color:16761707,transparent:!0,opacity:.055,blending:Zn,depthWrite:!1,side:Pt}),this.lampPts.length);w.material.opacity=.09;const M=At(64,256,R=>{const D=R.createLinearGradient(0,0,0,256);D.addColorStop(0,"rgba(255,255,255,0.9)"),D.addColorStop(1,"rgba(255,255,255,0)"),R.fillStyle=D,R.fillRect(0,0,64,256);const N=R.createLinearGradient(0,0,64,0);N.addColorStop(0,"rgba(0,0,0,1)"),N.addColorStop(.5,"rgba(0,0,0,0)"),N.addColorStop(1,"rgba(0,0,0,1)"),R.globalCompositeOperation="destination-out",R.fillStyle=N,R.fillRect(0,0,64,256)}),y=new ft(new nn(3.2,23),new ot({map:M,color:16760430,transparent:!0,opacity:.48,blending:Zn,depthWrite:!1}),this.lampPts.length*2);this.lampPts.forEach((R,D)=>{c(w,D,R.x,R.y,4.3,0);for(const N of[0,1]){const O=R.ang+N*Math.PI,G=R.x+Math.cos(O)*8,q=R.y+Math.sin(O)*8;n.setFromEuler(s.set(-Math.PI/2,0,-O+Math.PI/2)),t.compose(new I(G,.13,-q),n,r),y.setMatrixAt(D*2+N,t)}}),w.renderOrder=3,y.renderOrder=4,this.scene.add(w,y),this.fxObjects.push(w,y),this.mirrorHide.push(w,y),Yn??(Yn=Fr());const T=tt.bounds;for(let R=0;R<14;R++){const D=new $i(new _i({map:Yn,color:9413576,transparent:!0,opacity:.05+a()*.06,depthWrite:!1}));D.position.set(T.minX+a()*(T.maxX-T.minX),10+a()*26,-(T.minY+a()*(T.maxY-T.minY))),D.scale.set(190+a()*170,42+a()*34,1),this.scene.add(D),this.fogSprites.push(D),this.fxObjects.push(D),this.mirrorHide.push(D)}}updateSignals(e){if(!this.signalLights)return;const t=Math.floor(e*2);if(t===this.signalAt)return;this.signalAt=t;const n=[new Ue(16722474),new Ue(16756768),new Ue(3080074)],s=[new Ue(3804429),new Ue(3811848),new Ue(866844)],r=this.signalLights.count/3;for(let o=0;o<r;o++){const a=(e+o*3.7)%14,c=a<6?2:a<7.2?1:0;for(let l=0;l<3;l++)this.signalLights.setColorAt(o*3+l,l===c?n[l]:s[l])}this.signalLights.instanceColor&&(this.signalLights.instanceColor.needsUpdate=!0)}buildLandmarks(){const e=new Xt,t=new Ge({color:14212578,metalness:.6,roughness:.4});for(let d=0;d<3;d++){const p=new De(new Bt(1.6,3.2,150,8),t),_=d/3*Math.PI*2;p.position.set(Math.cos(_)*13,72,Math.sin(_)*13),p.rotation.z=Math.cos(_)*.17,p.rotation.x=-Math.sin(_)*.17,e.add(p)}const n=new De(new Bt(34,15,13,48),new Ge({color:15262420,emissive:16761707,emissiveIntensity:.35,metalness:.4,roughness:.4}));n.position.y=158,e.add(n);const s=new De(new Bt(33.4,30,5.5,48,1,!0),new Ge({color:16767372,emissive:16760430,emissiveIntensity:1.6,map:At(512,32,d=>{d.fillStyle="#ffd98c",d.fillRect(0,0,512,32),d.fillStyle="rgba(60,40,20,0.85)";for(let p=0;p<512;p+=16)d.fillRect(p,0,3,32)})}));s.position.y=156,e.add(s),Yn??(Yn=Fr());const r=new $i(new _i({map:Yn,color:16728128,transparent:!0,opacity:.9,blending:Zn,depthWrite:!1}));r.position.y=200,r.scale.setScalar(26),e.add(r);const o=new De(new Bt(.5,1.4,34,8),t);o.position.y=181,e.add(o),e.position.set(-540,0,-640),e.scale.setScalar(1.25),this.scene.add(e);const a=new Xt,c=new De(new xi(30,1.1,8,48),new Ge({color:2240580,emissive:6737151,emissiveIntensity:1.1}));a.add(c);for(let d=0;d<12;d++){const p=d/12*Math.PI*2,_=new De(new qn(2.4,10,8),new Ge({color:14674418,emissive:16767372,emissiveIntensity:.8}));_.position.set(Math.cos(p)*30,Math.sin(p)*30,0),a.add(_)}a.position.set(-560,36,140),a.rotation.y=.5,this.scene.add(a);const l=new Ge({color:2305863,roughness:1}),h=new ft(at(56,1,56),l,42);{const d=new lt;for(let p=0;p<42;p++){const _=p/42*Math.PI*2,x=1250+p%5*130,m=70+p*37%150;d.makeScale(1,m,1).setPosition(Math.cos(_)*x,m/2,Math.sin(_)*x),h.setMatrixAt(p,d)}}this.scene.add(h),this.mirrorHide.push(h),this.isoHide.push(h);const f=new De(new Nr(620,300,40),new Ge({color:10335444,roughness:1}));f.position.set(1500,60,1900),this.scene.add(f)}ensureActors(e){for(;this.policeCars.length<e.police.length;){const n=bc(1382429,{police:!0}),s=new tn(et.coneRange,28,-.62,et.coneHalfAngle*2),r=new De(s,new ot({color:16756768,transparent:!0,opacity:.13,depthWrite:!1,side:Pt}));s.rotateX(-Math.PI/2),this.scene.add(n,r),this.policeCars.push(n),this.cones.push(r)}const t=[12633806,3362926,8007214,3038798,5594987,9071931,3882890];for(;this.trafficCars.length<e.traffic.length;){const n=this.trafficCars.length,s=Wg(t[n%t.length],n%5);s.scale.setScalar(.96),this.scene.add(s),this.trafficCars.push(s)}}place(e,t,n,s,r=0){const o=t-Math.sin(s)*r,a=n+Math.cos(s)*r;e.position.set(o,0,-a),e.rotation.y=s}render(e,t){this.ensureActors(e);const n=e.player;this.playerCar.scale.setScalar(this.camMode==="iso"?1.95:1),this.place(this.playerCar,n.x,n.y,n.heading,0),this.playerRing.visible=e.phase==="playing",this.playerRing.position.set(n.x,.35,-n.y),this.playerRing.scale.setScalar(1+Math.sin(e.time*6)*.1);for(const w of this.isoHide)w.visible=!(this.camMode==="iso"&&(e.phase==="playing"||this.homeOcclude));const s=this.playerCar.userData.shell,r=t>0?(n.speed-this.prevSpeed)/t:0;this.prevSpeed=n.speed,s.rotation.x+=(e.steerAngle*.09-e.drift*.05-s.rotation.x)*Math.min(1,t*8),s.rotation.z+=(Math.max(-.045,Math.min(.045,-r*.0022))-s.rotation.z)*Math.min(1,t*6),Lo(this.playerCar,n.speed,t,-e.steerAngle*.42),e.police.forEach((w,M)=>{const y=this.policeCars[M],T=this.cones[M],R=Math.hypot(n.x-w.x,n.y-w.y),D=R<et.sirenRadius;y.visible=D,y.scale.setScalar(this.camMode==="iso"?1.8:1),T.visible=D&&R<165&&e.phase==="playing",this.place(y,w.x,w.y,w.heading,2.2),T.position.set(w.x,.16,-w.y),T.rotation.y=w.heading,T.material.color.set(w.sees?16726072:16756768),T.material.opacity=w.sees?.2:.11;const N=Math.sin(e.time*14+M*2)>0,O=w.mode==="chase"||w.mode==="follow",G=y.userData.red,q=y.userData.blue;G.material.emissiveIntensity=O&&N?6:.25,q.material.emissiveIntensity=O&&!N?6:.25;const z=y.userData.glow;z.material.color.set(N?16719904:2250239),z.material.opacity=O?.38:.1;const K=y.userData.redGlow,ae=y.userData.blueGlow;K.material.opacity=O&&N?.85:.06,ae.material.opacity=O&&!N?.85:.06,K.scale.setScalar(O&&N?5.4:3.4),ae.scale.setScalar(O&&!N?5.4:3.4),Lo(y,w.speed,t)}),e.traffic.forEach((w,M)=>{const y=this.trafficCars[M];y.visible=Math.hypot(n.x-w.x,n.y-w.y)<118,y.scale.setScalar(this.camMode==="iso"?1.55:.96),y.visible&&(this.place(y,w.x,w.y,w.heading,w.lane*4.4),Lo(y,w.speed,t))});const o=Tt.get(e.exitId);this.exitGroup.position.set(o.x,0,-o.y);const a=e.spotted||e.searching;this.exitGroup.visible=!0,this.exitGroup.traverse(w=>{const M=w.material;M&&"emissive"in M&&M.emissive.set(a?16726072:3080074),M&&w.name!=="gem"&&"color"in M&&M.transparent&&M.color.set(a?16726072:3080074)});const c=this.exitGroup.getObjectByName("gem");c&&(c.rotation.y+=t*2.2,c.position.y=20+Math.sin(e.time*2.4)*1.8);const l=e.time*.9%1;for(const[w,M]of[["ring1",0],["ring2",.5]]){const y=this.exitGroup.getObjectByName(w);if(!y)continue;const T=(l+M)%1;y.scale.setScalar(1+T*1.15),y.material.opacity=.95*(1-T*.75),y.material.color.set(a?16726072:3080074)}const h=this.exitGroup.getObjectByName("beam").material;h.color.set(a?16726072:3080074),h.opacity=.3+Math.sin(e.time*5)*.08;const f=this.exitGroup.getObjectByName("exitLabel");f.position.y=132+Math.sin(e.time*2)*5,f.material.color.set(a?16751258:16777215);const d=e.phase==="playing"?Rc(e):null,p=e.phase==="playing"?La(e):null,_=p?Math.hypot(p.x-n.x,p.y-n.y):999,x=e.spotted?16756768:3080074;if(this.guideChevrons.forEach((w,M)=>{const y=15+M*14;if(w.visible=e.phase==="playing"&&y<_+30,!w.visible)return;let R=(d?d.angle:n.heading)-n.heading;R=Math.atan2(Math.sin(R),Math.cos(R));const D=(M+1)/6,N=Math.sin(R)*D*D*16;w.scale.setScalar(1.65),w.position.set(n.x+Math.cos(n.heading)*y-Math.sin(n.heading)*N,.22,-(n.y+Math.sin(n.heading)*y+Math.cos(n.heading)*N)),w.rotation.y=n.heading+R*D;const O=w.material;O.color.set(x),O.opacity=.6+.38*Math.max(0,Math.sin(e.time*6-M*.9))}),this.junctionArrow.visible=e.phase==="playing"&&p!==null&&_<190,this.junctionArrow.visible&&p&&d){this.junctionArrow.position.set(p.x,2.2+Math.sin(e.time*5)*.4,-p.y),this.junctionArrow.rotation.y=d.angle;const w=this.junctionArrow.material;w.color.set(x),w.opacity=.78+Math.sin(e.time*6)*.22}if(e.drift>.15||e.phase==="playing"&&n.speed>21){for(let w=0;w<6;w++){const M=Math.floor(Math.random()*240)*3;this.smokeData[M]=n.x-Math.cos(n.heading)*3+(Math.random()-.5)*2,this.smokeData[M+1]=.7+Math.random(),this.smokeData[M+2]=-n.y+Math.sin(n.heading)*3+(Math.random()-.5)*2}this.smoke.geometry.getAttribute("position").needsUpdate=!0}if(this.smoke.material.opacity=Math.max(e.drift*.45,e.phase==="playing"?Math.min(.3,Math.max(0,(n.speed-21)/70)):0),this.smoke.material.color.set(e.drift>.3?14212582:11519198),this.playerPin.visible=e.phase==="intro"&&this.introT<.78,this.playerPin.visible){this.playerPin.position.set(n.x,0,-n.y);const w=1+Math.sin(e.time*7)*.18;this.playerPin.scale.set(w,1,w);const M=this.playerPin.getObjectByName("youLabel"),y=Math.max(.12,1-this.introT*1.15);M.scale.set(112*y,45*y,1),M.material.opacity=Math.min(1,y*1.6)}if(this.routeLine.visible=e.phase==="intro",this.introDim.visible=e.phase==="intro"&&this.introT<.82,this.routeLine.visible){const w=`${e.exitId}:${e.player.to}`;if(w!==this.routeKey){this.routeKey=w,this.routeLine.clear();const M=Pc(e).map(D=>new I(D.x,36,-D.y)),y=new ot({color:16761370,depthTest:!1,fog:!1,transparent:!0,opacity:.95}),T=new ot({color:16777215,depthTest:!1,fog:!1,transparent:!0,opacity:.95}),R=new I(0,1,0);for(let D=0;D+1<M.length;D++){const N=M[D],O=M[D+1],G=N.distanceTo(O);for(let q=14;q<G-8;q+=52){const z=Math.min(34,G-q),K=new De(new Bt(6.4,6.4,z,8),y);K.position.lerpVectors(N,O,(q+z/2)/G),K.quaternion.setFromUnitVectors(R,O.clone().sub(N).normalize()),K.renderOrder=995;const ae=new De(new Bt(2.8,2.8,z,8),T);ae.position.copy(K.position),ae.quaternion.copy(K.quaternion),ae.renderOrder=996,this.routeLine.add(K,ae)}}}}const m=188,u=(w,M,y)=>this.frameIso(w,M,y);if(e.phase==="intro"){this.hemi.intensity=1.7,this.introT=Math.min(1,this.introT+t/et.introZoomSec);const w=this.introT,M=Math.max(0,Math.min(1,(w-.5)/.5)),y=1-(1-M)*(1-M),T=Tt.get(e.exitId),R=(n.x+T.x)/2,D=(n.y+T.y)/2,N=T.x-n.x,O=T.y-n.y,G=Math.hypot(N,O),q=Math.abs(N+O)/Math.SQRT2,z=Math.abs(-N+O)/Math.SQRT2*.58+190,K=Math.max(820,q/(innerWidth/innerHeight)*1.3,z*1.25),ae=R+(n.x-R)*y,ge=D+(n.y-D)*y,Oe=K+(m-K)*y;if(this.camMode==="iso")u(ae,ge,Oe);else{const qe=Ot(R,D-G*.14,Math.max(620,Math.min(1040,G*1.02))),Je=Ot(n.x-Math.cos(n.heading)*et.cameraBack,n.y-Math.sin(n.heading)*et.cameraBack,et.cameraHeight);this.chaseCam.position.lerpVectors(qe,Je,y),this.chaseCam.fov=66,this.chaseCam.updateProjectionMatrix(),this.chaseCam.lookAt(Ot(ae,ge,0))}this.camHeading=n.heading}else if(this.camMode==="iso"){this.hemi.intensity=1.5;const w=30+n.speed*.5,M=n.x+Math.cos(n.heading)*w,y=n.y+Math.sin(n.heading)*w,T=m+Math.min(38,n.speed*.7);this.viewH+=(T-this.viewH)*Math.min(1,t*2.2),u(M,y,this.viewH),this.camHeading=n.heading}else{this.hemi.intensity=1.5;let w=n.heading-this.camHeading;w=Math.atan2(Math.sin(w),Math.cos(w)),this.camHeading+=w*Math.min(1,t*5.5);const M=e.police.reduce((K,ae)=>Math.hypot(n.x-ae.x,n.y-ae.y)<Math.hypot(n.x-K.x,n.y-K.y)?ae:K,e.police[0]),y=Math.hypot(n.x-M.x,n.y-M.y),R=(M.x-n.x)*Math.cos(n.heading)+(M.y-n.y)*Math.sin(n.heading)<0&&y<55&&(M.mode==="chase"||M.mode==="follow")?Math.min(7,(55-y)*.16):0;this.camBackSmooth+=(et.cameraBack+n.speed*.07+R-this.camBackSmooth)*Math.min(1,t*3);const D=this.camBackSmooth,N=et.cameraHeight-Math.min(1.1,n.speed*.028)+R*.35,O=n.speed>24?Math.sin(e.time*31)*.045*(n.speed/37):0,G=n.x-Math.cos(this.camHeading)*D,q=n.y-Math.sin(this.camHeading)*D;this.chaseCam.position.set(G,N+O,-q),this.chaseCam.lookAt(Ot(n.x+Math.cos(this.camHeading)*et.cameraAhead,n.y+Math.sin(this.camHeading)*et.cameraAhead,2)),this.chaseCam.rotateZ(e.steerAngle*.03+e.drift*.02);const z=62+Math.min(19,n.speed*.52);Math.abs(this.chaseCam.fov-z)>.1&&(this.chaseCam.fov=z,this.chaseCam.updateProjectionMatrix()),this.skyMesh.position.set(n.x,0,-n.y)}if(this.sun.position.set(n.x-560,330,-n.y+300),this.sun.target.position.set(n.x,0,-n.y),this.streaks.position.copy(this.camera.position),this.streaks.rotation.y=this.camHeading,this.streaks.material.opacity=e.phase==="playing"&&this.effectsOn&&this.camMode==="chase"?Math.min(.27,Math.max(0,(n.speed-15)/52)):0,e.phase==="playing"&&n.speed>15){const w=this.streaks.geometry.getAttribute("position"),M=w.array,y=n.speed*2.1*t,T=2.2+n.speed*.22;for(let R=0;R<M.length;R+=6)M[R+2]+=y,M[R+5]=M[R+2]+T,M[R+2]>58&&(M[R+2]=-58,M[R+5]=-58+T);w.needsUpdate=!0}for(const w of this.fogSprites)w.visible=this.effectsOn&&e.phase==="playing";if(this.effectsOn)for(const w of this.fogSprites)w.position.x+=t*2.2,w.position.x>tt.bounds.maxX+220&&(w.position.x=tt.bounds.minX-220);this.updateOcclusion(e);const g=e.police.reduce((w,M)=>Math.hypot(n.x-M.x,n.y-M.y)<Math.hypot(n.x-w.x,n.y-w.y)?M:w,e.police[0]),E=Math.hypot(n.x-g.x,n.y-g.y),v=e.spotted||g.mode==="chase"||g.mode==="follow",C=Math.sin(e.time*22)>0,P=this.policeWash.material;P.color.set(C?16719904:2250239),P.opacity=v?Math.max(.01,.05*(1-E/160)):0,this.policeWash.position.set(n.x,.14,-n.y);const L=v&&E<et.sirenRadius?Math.max(0,1-E/170):0;this.policeLight.intensity=C?42*L:8*L,this.policeLight2.intensity=C?8*L:42*L,this.policeLight.position.set(g.x,5,-g.y),this.policeLight2.position.set(g.x,5,-g.y),this.frame++,e.phase==="playing"&&this.frame%4===0&&(this.renderer.shadowMap.needsUpdate=!0),this.updateSignals(e.time),this.renderer.render(this.scene,this.camera),this.drawCalls=this.renderer.info.render.calls,this.mirrorEnabled&&this.mirrorVisible&&e.phase==="playing"&&this.renderMirror(e)}renderMirror(e){const t=e.player,n=this.mirrorRect,s=Math.cos(t.heading),r=Math.sin(t.heading),o=0;this.mirrorCam.aspect=n.w/n.h,this.mirrorCam.updateProjectionMatrix(),this.mirrorCam.position.set(t.x-r*o+s*.5,6.5,-(t.y+s*o+r*.5));let a=t.x-r*o-s*42,c=t.y+s*o-r*42;const l=e.police.reduce((x,m)=>{const u=g=>(g.x-t.x)*s+(g.y-t.y)*r+Math.hypot(t.x-g.x,t.y-g.y)*.35;return u(m)<u(x)?m:x},e.police[0]),h=Math.hypot(t.x-l.x,t.y-l.y);(l.x-t.x)*s+(l.y-t.y)*r<0&&h<200&&(a=l.x,c=l.y,this.mirrorCam.position.set(t.x+(l.x-t.x)*.42,7,-(t.y+(l.y-t.y)*.42))),this.mirrorCam.lookAt(a,1.2,-c);for(const x of this.policeCars)x.visible&&x.scale.setScalar(Math.max(2.2,Math.min(6,260/Math.max(20,h))));this.hemi.intensity=3.1;const d=[this.policeLight.intensity,this.policeLight2.intensity];this.policeLight.intensity=0,this.policeLight2.intensity=0,this.policeWash.visible=!1;const p=[];for(const x of[...this.mirrorHide,this.playerCar,this.playerRing,this.streaks,this.smoke,this.exitGroup,...this.cones])x.visible&&(x.visible=!1,p.push(x));const _=innerHeight-(n.y+n.h);this.renderer.toneMappingExposure=2.2,this.renderer.setScissorTest(!0),this.renderer.setScissor(n.x,_,n.w,n.h),this.renderer.setViewport(n.x,_,n.w,n.h),this.renderer.render(this.scene,this.mirrorCam),this.renderer.setScissorTest(!1),this.renderer.toneMappingExposure=1.36,this.renderer.setViewport(0,0,innerWidth,innerHeight);for(const x of p)x.visible=!0;for(const x of this.policeCars)x.scale.setScalar(this.camMode==="iso"?1.8:1);this.hemi.intensity=1.3,this.policeLight.intensity=d[0],this.policeLight2.intensity=d[1],this.policeWash.visible=!0}updateOcclusion(e){const t=e.player,n=t.x+150,s=t.y-150,r=t.x,o=t.y;for(const a of this.buildingMeshes){const c=Math.max(a.minX-t.x,0,t.x-a.maxX),l=Math.max(a.minY-t.y,0,t.y-a.maxY),h=Math.hypot(c,l);if(a.mesh.visible=e.phase==="intro"&&!this.homeOcclude||h<175,!a.mesh.visible)continue;let f=!1;if(a.height>9&&(e.phase==="playing"||this.homeOcclude)){const p=r-n,_=o-s;let x=0,m=1.05;const u=(v,C,P,L)=>{if(Math.abs(C)<1e-9)return v>=P&&v<=L;let w=(P-v)/C,M=(L-v)/C;return w>M&&([w,M]=[M,w]),x=Math.max(x,w),m=Math.min(m,M),x<=m};f=u(n,p,a.minX-72,a.maxX+72)&&u(s,_,a.minY-72,a.maxY+72)&&h<165;const g=(a.minX+a.maxX)/2,E=(a.minY+a.maxY)/2;h<135&&g>t.x-34&&E<t.y+34&&(f=!0)}const d=f?.16:1;for(const p of a.mats)Math.abs(p.opacity-d)>.01&&(p.opacity=d,p.transparent=f,p.depthWrite=!f,p.needsUpdate=!0)}}pinScreen(e){const t=(s,r,o)=>{const a=new I(s,o,-r).project(this.camera);return{x:(a.x*.5+.5)*innerWidth,y:(-a.y*.5+.5)*innerHeight}},n=Tt.get(e.exitId);return{you:t(e.player.x,e.player.y,30),exit:t(n.x,n.y,60)}}frameIso(e,t,n){const s=innerWidth/innerHeight,r=this.isoCam;r.left=-n*s/2,r.right=n*s/2,r.top=n/2,r.bottom=-n/2,r.updateProjectionMatrix();const o=900;r.position.set(e+o,o,-t+o),r.lookAt(e,0,-t),this.skyMesh&&this.skyMesh.position.set(e,0,-t)}setPixelRatio(e){this.renderer.setPixelRatio(e),this.resize()}resize(){const e=innerWidth,t=innerHeight;this.renderer.setSize(e,t,!1),this.chaseCam.aspect=e/t,this.chaseCam.updateProjectionMatrix();const n=e/t,s=this.viewH;this.isoCam.left=-s*n/2,this.isoCam.right=s*n/2,this.isoCam.top=s/2,this.isoCam.bottom=-s/2,this.isoCam.updateProjectionMatrix()}}const He=i=>document.getElementById(i),qg=He("game"),$e=new Xg(qg);let vi=Math.min(4,Math.max(0,Number(localStorage.getItem("slipline3d-level")??0)||0)),he=Lc(vi,Math.random),$n=!1,es=!1,yi=!1;$e.ensureActors(he);let wc=0,Tc="",hn=null;function Yg(){if(!(navigator.webdriver||location.search.includes("noaudio"))){if(hn){hn.ctx.resume();return}try{const i=new AudioContext,e=i.createOscillator();e.type="sawtooth",e.frequency.value=55;const t=i.createOscillator();t.type="square",t.frequency.value=28;const n=i.createGain();n.gain.value=0;const s=i.createBiquadFilter();s.type="lowpass",s.frequency.value=520,e.connect(s),t.connect(s),s.connect(n).connect(i.destination),e.start(),t.start();const r=i.createBuffer(1,i.sampleRate,i.sampleRate),o=r.getChannelData(0);for(let d=0;d<o.length;d++)o[d]=Math.random()*2-1;const a=i.createBufferSource();a.buffer=r,a.loop=!0;const c=i.createBiquadFilter();c.type="bandpass",c.frequency.value=900;const l=i.createGain();l.gain.value=0,a.connect(c).connect(l).connect(i.destination),a.start();const h=i.createOscillator();h.type="triangle",h.frequency.value=760;const f=i.createGain();f.gain.value=0,h.connect(f).connect(i.destination),h.start(),hn={ctx:i,engine:e,engine2:t,filter:s,engineGain:n,windGain:l,siren:h,sirenGain:f}}catch{hn=null}}}function Hs(){Yg(),he=Lc(vi,Math.random),he.auto=yi,$e.introT=0,$n=!0,es=!1,$e.homeOcclude=!1,He("home").classList.add("hidden"),He("result").classList.add("hidden"),He("hud").classList.remove("hidden")}He("startBtn").addEventListener("click",Hs);He("retryBtn").addEventListener("click",Hs);He("nextBtn").addEventListener("click",()=>{he.phase==="escaped"&&(vi=Math.min(4,vi+1),localStorage.setItem("slipline3d-level",String(vi))),Hs()});He("autoBtn").addEventListener("click",()=>{yi=!yi,He("autoBtn").textContent=`AUTO: ${yi?"ON":"OFF"}`});function Ra(){const i=He("mirrorFrame").getBoundingClientRect();$e.mirrorRect={x:i.x,y:i.y,w:i.width,h:i.height}}He("mirrorBtn").addEventListener("click",()=>{$e.mirrorEnabled=!$e.mirrorEnabled,He("mirrorBtn").style.opacity=$e.mirrorEnabled?"1":"0.45"});He("pauseBtn").addEventListener("click",()=>{es=!es,He("pauseBtn").textContent=es?"▶":"❚❚"});const Or=new Map,fn=new Set;let Sh=!1,Eh=!1;function as(){if(yi)return;const i=new Set(Or.values()),e=i.has("left")||fn.has("left"),t=i.has("right")||fn.has("right");he.input.steer=e&&t?0:e?1:t?-1:0,he.input.brake=Sh||fn.has("brake")||e&&t&&Or.size>=2,he.input.nitro=Eh||fn.has("nitro"),He("steerL").classList.toggle("on",e),He("steerR").classList.toggle("on",t),He("brakeBtn").classList.toggle("on",he.input.brake),He("nitroBtn").classList.toggle("on",he.input.nitro)}addEventListener("pointerdown",i=>{!$n||he.phase!=="playing"||i.target.closest("button")||(Or.set(i.pointerId,i.clientX<innerWidth/2?"left":"right"),as())});for(const i of["pointerup","pointercancel"])addEventListener(i,e=>{Or.delete(e.pointerId),as()});for(const[i,e]of[["brakeBtn",t=>Sh=t],["nitroBtn",t=>Eh=t]]){const t=He(i);t.addEventListener("pointerdown",n=>{n.preventDefault(),e(!0),as()});for(const n of["pointerup","pointercancel","pointerleave"])t.addEventListener(n,()=>{e(!1),as()})}addEventListener("keydown",i=>{if(!$n){(i.key==="Enter"||i.key===" ")&&Hs();return}const e=i.key.toLowerCase();if(e==="arrowleft"||e==="a")fn.add("left");else if(e==="arrowright"||e==="d")fn.add("right");else if(e===" ")fn.add("brake");else if(e==="shift")fn.add("nitro");else if(e==="p"||e==="escape")He("pauseBtn").click();else return;i.preventDefault(),as()});addEventListener("keyup",i=>{const e=i.key.toLowerCase();e==="arrowleft"||e==="a"?fn.delete("left"):e==="arrowright"||e==="d"?fn.delete("right"):e===" "?fn.delete("brake"):e==="shift"&&fn.delete("nitro"),as()});addEventListener("resize",()=>{$e.resize(),Ra()});document.addEventListener("visibilitychange",()=>{document.hidden&&$n&&(es=!0)});const $g={left:"⬅",right:"➡",straight:"⬆",uturn:"⬇"};function Jg(i){const e=Tt.get(he.exitId),t=Math.round(Math.hypot(e.x-he.player.x,e.y-he.player.y));He("levelPill").textContent=`SEATTLE L${vi+1}`;const n=He("statePill"),s=he.spotted?"CHASE":he.eye>.05?"SEEN":he.searching?"SEARCHING":"CLEAR",r=Math.atan2(e.y-he.player.y,e.x-he.player.x)-he.player.heading,o=["⬆","⬉","⬅","⬋","⬇","⬊","➡","⬈"],a=(Math.round(r/(Math.PI/4))%8+8)%8;n.textContent=`${s} EXIT ${o[a]}${Da(he)?"🔒":""} ${t}m`,n.className=`pill ${he.spotted?"chase":s==="CLEAR"?"clear":"seen"}`,He("eyeFill").style.width=`${he.eye*100}%`,He("bustFill").style.width=`${he.bust*100}%`;const c=he.phase==="intro";n.style.display=c?"none":"",He("street").style.display=c?"none":"",document.querySelector(".meters").style.display=c||he.eye<.02&&he.bust<.02?"none":"";for(const M of["steerL","steerR","brakeBtn","nitroBtn"])He(M).style.display=he.phase==="playing"?"block":"none";He("nitroFill").style.width=`${he.nitro*100}%`,He("pauseBtn").style.display=c?"none":"",He("mirrorBtn").style.display=c?"none":"",He("speedo").style.display=c?"none":"",He("street").textContent=he.player.street||"Seattle",He("speed").textContent=String(Math.round(he.player.speed*3.6));const l=he.phase==="playing"?Rc(he):null,h=he.phase==="playing"?La(he):null,f=h?Math.round(Math.hypot(h.x-he.player.x,h.y-he.player.y)):0,d=He("queue");d.textContent=l&&f>24?`${l.turn==="straight"?"⬆":$g[l.turn]} TURN ${f}m`:"",d.className=l&&l.turn!=="straight"&&f<70?"suggest warn":"suggest",d.style.display=d.textContent?"":"none";const p=He("introExit");p.style.display=c?"block":"none",c&&(p.textContent=`EXIT ${t}m`);const _=he.police.reduce((M,y)=>Math.hypot(he.player.x-y.x,he.player.y-y.y)<Math.hypot(he.player.x-M.x,he.player.y-M.y)?y:M,he.police[0]),x=Math.round(Math.hypot(he.player.x-_.x,he.player.y-_.y)),m=Math.atan2(_.y-he.player.y,_.x-he.player.x)-he.player.heading,u=["⬆","⬉","⬅","⬋","⬇","⬊","➡","⬈"],g=(Math.round(m/(Math.PI/4))%8+8)%8,E=He("mirrorFrame"),v=he.phase==="playing"&&$e.mirrorEnabled&&(he.spotted||he.searching||x<120);E.style.display=v?"block":"none",$e.mirrorVisible=v,Ra();const C=he.phase==="playing"&&he.time<3.5&&!yi;for(const M of["holdL","holdR"])He(M).style.display=C?"flex":"none";const P=c?$e.pinScreen(he):null;for(const[M,y]of[["youPin",P==null?void 0:P.you],["exitPin",P==null?void 0:P.exit]]){const T=He(M);T.style.display=y?"block":"none",y&&(T.style.left=`${y.x}px`,T.style.top=`${y.y}px`)}v&&(E.classList.toggle("threat",he.spotted),He("mirrorTag").textContent=`🚔 ${x}m`,Ra());const L=He("threat"),w=he.phase==="playing"&&(he.spotted||he.searching||x<120);L.style.display=w?"block":"none",w&&(L.textContent=`🚔 ${u[g]} ${x}m`),he.message&&he.message!==Tc&&(Tc=he.message,wc=i+1400,He("msg").textContent=he.message),He("msg").style.opacity=i<wc?"1":"0",He("wash").style.opacity=he.spotted?String(.08+Math.sin(i/70)*.05):"0",He("vignette").style.opacity=String(.55+Math.min(.45,he.player.speed/et.playerCruise*.45))}function Zg(){He("resultTitle").textContent=he.phase==="escaped"?"ESCAPED 🏁":"BUSTED 🚔",He("nextBtn").textContent=he.phase==="escaped"?vi>=4?"PLAY AGAIN":"NEXT LEVEL":"TRY AGAIN",He("resultStats").innerHTML=`Score <b>${Math.round(he.score)}</b> · Time ${he.time.toFixed(1)}s<br>Spotted ×${he.spottedCount} · Near misses ×${he.nearMisses}<br>`+(he.phase==="escaped"?"No citation issued.":"Seattle Police Department · King County"),He("result").classList.remove("hidden")}let Pa=performance.now(),Do=0,Ac=Pa,Io=!1;function bh(i){requestAnimationFrame(bh);const e=Math.min(.05,(i-Pa)/1e3);if(Pa=i,Do++,i-Ac>1e3&&($e.fps=Do,Do=0,Ac=i,location.search.includes("fps")&&(He("fps").textContent=`${$e.fps} fps`),$n&&$e.fps>=8&&$e.fps<27&&$e.effectsOn?$e.setEffects(!1):$n&&$e.fps>0&&$e.fps<24&&$e.renderer.getPixelRatio()>1?$e.setPixelRatio(Math.max(1,$e.renderer.getPixelRatio()-.25)):$n&&$e.fps>=6&&$e.fps<22&&$e.mirrorEnabled&&($e.mirrorEnabled=!1,He("mirrorBtn").style.opacity="0.45")),!$n){$e.render(he,0);const t=he.player;if($e.homeOcclude=!0,$e.camMode==="iso")$e.frameIso(t.x+34,t.y-34,178);else{const n=Math.sin(i/4200)*4;$e.chaseCam.position.set(t.x-Math.cos(t.heading)*19-Math.sin(t.heading)*n*.6,7.4,-(t.y-Math.sin(t.heading)*19+Math.cos(t.heading)*n*.6)),$e.chaseCam.lookAt(t.x+Math.cos(t.heading)*9,1.6,-(t.y+Math.sin(t.heading)*9))}$e.playerPin.visible=!1,$e.routeLine.visible=!1,$e.introDim.visible=!1,$e.updateOcclusion(he),$e.renderer.render($e.scene,$e.camera);return}if(es||(he.phase==="intro"?($e.render(he,e),$e.introT>=1&&(he.phase="playing",he.message="GO")):(qh(he),Xh(he,e,Math.random),$e.render(he,e),(he.phase==="escaped"||he.phase==="busted")&&!Io&&(Io=!0,Zg()),he.phase==="playing"&&(Io=!1))),Jg(i),hn){const t=he.player.speed/et.playerCruise;hn.engine.frequency.value=52+t*128,hn.engine2.frequency.value=26+t*64,hn.filter.frequency.value=420+t*900,hn.engineGain.gain.value=he.phase==="playing"?.026+t*.032:0,hn.windGain.gain.value=he.phase==="playing"?t*t*.045:0;const n=Math.min(...he.police.map(r=>Math.hypot(he.player.x-r.x,he.player.y-r.y))),s=he.spotted?.05:Math.max(0,.035*(1-n/et.sirenRadius));hn.sirenGain.gain.value=he.phase==="playing"?s:0,hn.siren.frequency.value=n<70?900+Math.sin(i/90)*320:720+Math.sin(i/240)*190}}requestAnimationFrame(bh);window.__SLIP3D__={start:Hs,get game(){return he},scene:$e,setSteer:i=>{he.input.steer=i},setBrake:i=>{he.input.brake=i},setNitro:i=>{he.input.nitro=i},setAuto:i=>{yi=i,he.auto=i}};

[out:json][timeout:180];
(
  way["highway"~"^(path|footway|track|unclassified|service|steps|bridleway)$"](27.66,86.60,28.03,86.95);
  way["natural"="glacier"](27.66,86.60,28.03,86.95);
  relation["natural"="glacier"](27.66,86.60,28.03,86.95);
  way["natural"="water"](27.66,86.60,28.03,86.95);
  relation["natural"="water"](27.66,86.60,28.03,86.95);
  way["waterway"="river"](27.66,86.60,28.03,86.95);
  node["natural"="peak"]["name"](27.60,86.55,28.10,87.05);
);
out geom;

const fs = require("fs");
const path = require("path");
const https = require("https");
const http = require("http");
const cheerio = require("cheerio");
const fetch = require("node-fetch");

const { detectFileSignature } = require("./data-collection/media-validation.cjs");
const { ensureDirectory, sha256 } = require("./data-collection/utils.cjs");

const ROOT = path.resolve(__dirname, "..");
const COLLECTED_DIR = path.join(ROOT, "data", "collected");
const SNAPSHOT_DIR = path.join(COLLECTED_DIR, "web-snapshots", "teachers");
const REPORT_FILE = path.join(COLLECTED_DIR, "photo-fetch-report.json");

// Some Chinese university subdomains (.edu.cn) serve incomplete intermediate EduSSL chains
const permissiveHttpsAgent = new https.Agent({ rejectUnauthorized: false, keepAlive: true });
const standardHttpAgent = new http.Agent({ keepAlive: true });

const UNI_SLUG = {
  "福州大学": "fzu",
  "浙江大学": "zju",
  "厦门大学": "xmu",
  "福建农林大学": "fafu",
  "华侨大学": "hqu",
  "中国科学院福建物质结构研究所": "fjirsm",
  "同济大学": "tongji",
  "江南大学": "jiangnan",
  "清华大学": "thu",
  "上海交通大学": "sjtu",
  "中山大学": "sysu",
  "华南理工大学": "scut"
};

// Direct profile URLs and directory seed URLs for newly added scholars
const DIRECT_PROFILE_CANDIDATES = {
  "teacher-real-xmu-sunshigang": [
    "https://chem.xmu.edu.cn/info/1420/1269.htm",
    "https://chem.xmu.edu.cn/szdw/中国科学院院士.htm"
  ],
  "teacher-real-xmu-yangyong": [
    "https://chem.xmu.edu.cn/info/1420/1260.htm"
  ],
  "teacher-real-xmu-dongquanfeng": [
    "https://chem.xmu.edu.cn/info/1420/1261.htm"
  ],
  "teacher-real-xmu-renbin": [
    "https://chem.xmu.edu.cn/info/1420/1268.htm"
  ],
  "teacher-real-xmu-yelongwu": [
    "https://chem.xmu.edu.cn/info/1420/1344.htm"
  ],
  "teacher-real-xmu-xierongjun": [
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGkeXqx-pbQahWZ5ltJnpLU00c_tdChp98FZr30OjG3a1xYY3OejLNic0rLSihOze0oz57vYkRmF7KF62hvLFmmRGDTiZj2elzFSosfiN528rMIVW8-tZweKbk="
  ],
  "teacher-real-xmu-dailizong": [
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQHZqDn1Z77tbLDy0D4D6zQ2slvC2cP0f5fA8J9QbEv5HZ_hBP8Cla2_zXzBdOjlX1iE5LT508hLPB_q0qrlWk86rnjTuZHrCXjttpOvvXtW2Iw3vCgVvc738Fue-yy7uw=="
  ],
  "teacher-real-xmu-zhangjinbao": [
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQHs1udBpggrt1_LAUaYAC2vbzhZXFlilU8D8O3ZLDI0yF-D18DJJhOSqUXeKs3Of4Fwn8dbGbLYA4bBWFe0-mW00nZ2fDeYogu4d97LVIGEEhllixTHOki3C7lD2K4X7A=="
  ],
  "teacher-real-xmu-lisiwei": [
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEQEHo05CAr0hy1Pi2i8dFBhRFiFk2wTT00Nz1rTH3YqNuOGuQtIcVDfi-jIhEqMYgaufonWv9WkJmHUXJ-VaR7LXyJlVC_LUEfPLMbzXTCd2jozqkVMVosATMIl0jp"
  ],
  "teacher-real-xmu-xianingshao": [
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEOZcikd04jlqBKzmnBA6l6WchxTAPYVPvyj5NHjQTOH3FabjYQOrk9W8wnk_WPOsitXb9puryRHTI2uZlrkuO5fVdzTt5VDOdL0h_z2DXwLWe33uh9lDxbIOrPNh5j2Jk=",
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFIy3FK6R6WJvuQ5z7f4q1CUZwml58EDuW3AMhoxWaPO_nHyaJNTkF45tlmu7Jux7ECCX3sTIDxBV9GakwqiT6nAU7uKFQyBHapfKD7Qrjmuks1VwS8OQx-L9EuverxQXc="
  ],
  "teacher-real-xmu-wuqiao": [
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEF3c2ArFFL4sZsRXzeJz4fzO3AxmCRDWC_OhRRJ-DGam_qqQ8SNO0g1cBZEKgWWorrKKFgfNGawSbpMPt494kd0MOSDHEJBiP6ObucZcFzILH2FZCXsp4X9MafQNujrHs="
  ],
  "teacher-real-xmu-huangbangqin": [
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFZIxYAA7lTIO_F2uK4C2HdiEzr1mcQlWr7L2b0h9cv1Wl-gmj6s5jXYvu87XM74qknevj3IahGmsdRWNRaOqHzTGi7r2Rqsu9wWQ4o9Ominj770iFhk29U2We_AIS3CZpfwci6gKucKh_L7Qk=",
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFLBZgr97RE4xSHYEnNJlBXG3iyipNGP5fEYonIq-eCuQm5DLtZj9iVquVA6ZHHnrB9kCVYvoeiCKH7mpbKA_wygMLcmvbXVyjksARoB3Lcl0gBeKYXp0p5N4lEB-xwjg=="
  ],
  "teacher-real-xmu-duxingqiang": [
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEjDducQ4RRVnbVPZz76orfo8gcWqU1SWdNymsWEC3fmIDZ5JspLM3yewkjfpeaQXtolta5lU4Qq5RjaeK9NiS9jfoQwZn1iyGIhPYhRMlk5LB2tR6kBMJGJlkNDAY6"
  ],
  "teacher-real-fzu-wangyaxiong": [
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGcYHsgF3YVx-08tMYpct1_HHlyUzoh9gFQJ67-IT3-oTdJ-B8kZWKwBLu2kpbhtLn-3U2VMIL_kT49hrNDeo3UOm3yFR2-SvjRAk-KQsqaD5Gy6dmbC3iC-fgVIu_kMA=="
  ],
  "teacher-real-fzu-hebingwei": [
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGP_XF5e0AKez59tirY6gTEMsApXDU_DRO81dgcGw-UwM8Lf-wSzvv__Xe6PtrQ0YVLsN5DpdZfjBkYBKlYPLhSkuQbYi5Kuw69CQUVXfl8Wy0q0u19hPXKKaPFzoE2Cylk3lyhb4LeViU2rFEsvP50LN7MBpvckJlFFuky",
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGppIbSba_j0I8FDfRHTVbWm5bdBLNtR_mptjbOtCBU3bqFfSBY63VstZp4ovzXxZc88_06ZGjM4y4d3cVinCV25BpfPcdY1vmcRTFhU7sn63Cd77r00o7k629fPaTQkxwo"
  ],
  "teacher-real-hqu-xuxipeng": [
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGYbTF26xug1aXG9ExLkphoNin9yvREvb4TCHE-4haiRRyfzpO8jLJRFYRNm4WlpTkAshq96RgNdr6Ws4lS71qaI3P5d726wHYGT6mazi0x_Qo_XHklQuBDIQXw24qN-Q=="
  ],
  "teacher-real-hqu-dengchaohui": [
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQHYEZMGS4s5xLx8Qgpub428O9hx08TK90-61Slq8jYR8ftngCWFWvInll3Ghjud1ySF9VQ35YdG_Es7NYmY9W33B_2dHD-WexIt48Dh9Rc37j-ZLzDxg-eVKD3kHqvQBRsdvKk="
  ],
  "teacher-real-hqu-zhaoyaobing": [
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQF2gDaAHdyeb4jhptEgo16aQlyQVS3UCpxvDOgCIlj1krH1ZAkyLxQfDbScP4tiFhfyBiNEa-2NObvUp2HOfcs8tVIjF4B35XTziQOO9yzrVOWzrWXV62caFtzRbIbnO6ES_X1XF4Y="
  ],
  "teacher-real-fafu-xiehuaan": [
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGwTYbKEjQpZyKnwlTHkg384XE-byEYX0IiZqszhQK1VPc4zvodQyMOVzHLxu8MNmQrofsvFoQISyK_4gmunimLzSxMrRtImRuQu4IcyZTB4_AVodoarmLWXO2JiePoedBYaz0cJPyl-Uq1SIU=",
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGHF6G5vTVQwgQ1cSkcdjm2HuUdvD6pUDYTo1tRZh2_jFeE6tPUnnIrB34t4CN1LE8eAK3a49mo_Q_QVTJmgynuoNVigQNfHCOnqNMAHmmWMGbCaQiznYAzPoaHus39TiaokfpAb7vsNwvHAzi8dYyHKppNAAM9I6IPEZoxqds="
  ],
  "teacher-real-fafu-liaohong": [
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFZi-8wkQFRFeklTTp75m3PmUJJmRuzhnkSvo9zJgA25PzE9Jt4CZFAsBPrCAYgJbJxWSbq8eJLm0hisqQb_aJEuZsMYOyuPcUcJsDmAEB1YkJRLO0ISXd4CWwPclCjquJtoCuCd_9pLWozbHS48A=="
  ],
  "teacher-real-fafu-zhangyi": [
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQG2G2lpaMYMq4TCdZJe50qBD9GVdXsNdlV7sToA8-9sxvNh44gqxUmi0swxJjyH3vI-ZM5zHzQLnZ8ikG8ic6JiJ8vMJX9wsWism3zlaZ2Bhu_-eJMMOPBuFCvi120ZmRWblj2EB2Hwxg=="
  ],
  "teacher-real-fafu-zhengbaodong": [
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQF5YmGnEvZzg0v10PiJOjHrpUwMJf_ecOTqNDDwl-8H-dPcQFH0zFfp-iVlkHZZRS77hWNTrk730RaByUzDIwMXv1gzvDRyAkVVD6mnLylnSn8CoKn2dsep7FHV3q05o8FEueKjqvQkznOB"
  ],
  "teacher-real-fafu-liyi": [
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFVlEV-HQ61e2KkOTZ_J3LDUG2vjZb6xfhKLDX-cvbrYwtfoKzYVvd7GRBNgToPGyvB_8uOJ5FS890MCk5QXKvIeYnwrHFoKdzXXgcWsYtpn88m2BjCVyns7JTIHIUZ-YHzmDQ=",
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQE5XCRZIwYTjl4nAOKUvrV97hD3OP0gW82m2nX2DFrG8e4GN_YYOCgWQramhqCSfM_ewgVtBQy94PLD4LoWDXwQM6ChJzq0RUOrRZTq6QJ1Q63vs7aLE4ls6O_i4eXicorjsag7VT6tty0A6lDs4VzCslz4qSIpNQ=="
  ],
  "teacher-real-fafu-zhangjisen": [
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFlJEVVdIXY4wS7FGCUYhg5L3Ghflq8zgp9lOKeRfTBbdDaNcrcqphC6OJxJFXG68qKXdllqgvCDEIReA3FNbA7BwdGBI2BfatOe0VYXLUIWhM0KVq5554bgmeBabvJMydqtQi0_QFugw=="
  ],
  "teacher-real-xmu-jirongrong": [
    "http://mac.xmu.edu.cn/rrji-cn.html",
    "https://informatics.xmu.edu.cn/"
  ],
  "teacher-real-xmu-maobo": [
    "https://faculty.xmu.edu.cn/maobo",
    "https://informatics.xmu.edu.cn/"
  ],
  "teacher-real-xmu-zhouyinggang": [
    "https://faculty.xmu.edu.cn/ygzhou",
    "https://econ.xmu.edu.cn/"
  ],
  "teacher-real-fjirsm-caorong": [
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGpBSce_gwvxaCM9tiWZqI5ZCwSOFuqaBDFit_Kn8hItYmwhfltwDoNe8BOr8elWfPmHrQUdhLShD4qhq1ZzWaEJ-36HJA5VNuZr36_30nEVkSGzR0TML976UrUsuAp26whew==",
    "https://people.ucas.ac.cn/~rcao",
    "http://www.fjirsm.cas.cn/"
  ],
  "teacher-real-fjirsm-wangfengxiang": [
    "https://people.ucas.ac.cn/~wangfengxiang",
    "http://www.fjirsm.cas.cn/"
  ],
  "teacher-real-tongji-sunlimin": [
    "https://faculty-civileng.tongji.edu.cn/sunlimin",
    "https://civileng.tongji.edu.cn/"
  ],
  "teacher-real-tongji-liuyuqing": [
    "https://faculty.tongji.edu.cn/liuyuqing",
    "https://bridge.tongji.edu.cn/",
    "https://civileng.tongji.edu.cn/"
  ],
  "teacher-real-jn-chenwei": [
    "https://foodsci.jiangnan.edu.cn/info/1162/2275.htm",
    "https://foodsci.jiangnan.edu.cn/"
  ],
  "teacher-real-jn-jiangbo": [
    "https://foodsci.jiangnan.edu.cn/info/1162/2269.htm",
    "https://foodsci.jiangnan.edu.cn/"
  ],
  "teacher-real-thu-luojianbin": [
    "https://www.me.tsinghua.edu.cn/info/1126/1435.htm",
    "https://me.tsinghua.edu.cn/info/1126/1435.htm"
  ],
  "teacher-real-sjtu-dinghan": [
    "https://me.sjtu.edu.cn/info/1152/4351.htm",
    "http://mse.hust.edu.cn/info/1495/3697.htm"
  ],
  "teacher-real-sysu-hejianguo": [
    "https://lifesciences.sysu.edu.cn/teacher/307",
    "https://lifesciences.sysu.edu.cn/"
  ],
  "teacher-real-scut-huangfei": [
    "https://faculty.scut.edu.cn/clkxygc/hf3/main.htm",
    "https://www2.scut.edu.cn/materials/"
  ]
};

// College faculty directory seeds to crawl 1-2 hops for scholars at each school
const COLLEGE_DIRECTORY_SEEDS = {
  "厦门大学-材料": [
    "https://cm.xmu.edu.cn/szdw/zzjs.htm",
    "https://cm.xmu.edu.cn/szdw/js.htm",
    "https://cm.xmu.edu.cn/szdw.htm",
    "https://cm.xmu.edu.cn/xygk/xrld.htm"
  ],
  "厦门大学-生医环": [
    "https://sph.xmu.edu.cn/szdw.htm",
    "https://life.xmu.edu.cn/szdw.htm",
    "https://life.xmu.edu.cn/szdw/js.htm",
    "https://cee.xmu.edu.cn/szdw.htm",
    "https://cee.xmu.edu.cn/szdw/zzjs.htm",
    "https://sm.xmu.edu.cn/szdw.htm"
  ],
  "福州大学-土木": [
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQHBpS1gJkOb7edoqxkHId8lFfu8u0wEBgQp5LSpcUuew0DQH7bFcC4hObck6lX6VBHP_dLepN6a37EaRDDUj8SyoQY2wTBe-GMYbqGIm1arX-rEw5VdXGqy_CNO1ysugK22gQ==",
    "https://civil.fzu.edu.cn/szdw.htm",
    "https://civil.fzu.edu.cn/szdw/qlgcx.htm",
    "https://civil.fzu.edu.cn/szdw/jggcx.htm",
    "https://civil.fzu.edu.cn/szdw/jsml.htm"
  ],
  "福州大学-机械": [
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGMzh2g2Kic9kj0D5qH9KnRXWOfdU8gp9EI95HBRAJpM8LcK78X7eA-W6vsDqAj47Q_MhiKxmYFqk_s3MN1NLOuc3VsXK3kGK2cI69PTM2hUskCoRWG6e8woBM=",
    "https://jxxy.fzu.edu.cn/szdw.htm",
    "https://jxxy.fzu.edu.cn/szdw/jsml.htm",
    "https://mech.fzu.edu.cn/szdw.htm"
  ],
  "华侨大学": [
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQF06EDQ_31ObV7gyC4WSXYCys4Z2SzwlrgqpKwLMQUSJkFcPsJunGQICPWvRlJrqkQ_IIzeX2muoA1zVxssEzWpU_1CD1c5cUnTqXnMUkfQFIa4iSkatfJDkzc1mg==",
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQH9VJEAGmlYbGHc07Qa5sQFaVpR40SKhPSt6vScXsrWdiS1JbgMhjCpIB1nsocH03pj_wLjwL6Hy_BgVcIsJPedvd-0Nqil580PhkhtCfKPK6dyZT9sNd2E6RhOZuzsrg==",
    "https://www.hqu.edu.cn/xxgk/xrld.htm",
    "https://ime.hqu.edu.cn/szdw.htm",
    "https://med.hqu.edu.cn/szdw.htm",
    "https://civil.hqu.edu.cn/szdw.htm"
  ],
  "福建农林大学": [
    "https://www.fafu.edu.cn/xxgk/xrld.htm",
    "https://spxy.fafu.edu.cn/szdw.htm",
    "https://nxy.fafu.edu.cn/szdw.htm",
    "https://zhxy.fafu.edu.cn/szdw.htm",
    "https://zbxy.fafu.edu.cn/szdw.htm"
  ]
};

function getImageDimensions(buffer, ext) {
  try {
    if (ext === "png" && buffer.length >= 24) {
      return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
    }
    if (ext === "gif" && buffer.length >= 10) {
      return { width: buffer.readUInt16LE(6), height: buffer.readUInt16LE(8) };
    }
    if (ext === "webp" && buffer.length >= 30) {
      const chunk = buffer.subarray(12, 16).toString("ascii");
      if (chunk === "VP8 " && buffer.length >= 30) {
        return {
          width: buffer.readUInt16LE(26) & 0x3fff,
          height: buffer.readUInt16LE(28) & 0x3fff
        };
      }
      if (chunk === "VP8L" && buffer.length >= 25) {
        const b0 = buffer[21];
        const b1 = buffer[22];
        const b2 = buffer[23];
        const b3 = buffer[24];
        return {
          width: 1 + (((b1 & 0x3f) << 8) | b0),
          height: 1 + (((b3 & 0x0f) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6))
        };
      }
      if (chunk === "VP8X" && buffer.length >= 30) {
        return {
          width: 1 + buffer.readUIntLE(24, 3),
          height: 1 + buffer.readUIntLE(27, 3)
        };
      }
    }
    if (ext === "jpeg") {
      let i = 2;
      while (i + 9 < buffer.length) {
        if (buffer[i] !== 0xff) {
          i += 1;
          continue;
        }
        const marker = buffer[i + 1];
        if (marker === 0xff) {
          i += 1;
          continue;
        }
        if (marker === 0xd8 || marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7) || marker === 0x01) {
          i += 2;
          continue;
        }
        const segLen = buffer.readUInt16BE(i + 2);
        if (segLen < 2) break;
        const isSof =
          (marker >= 0xc0 && marker <= 0xc3) ||
          (marker >= 0xc5 && marker <= 0xc7) ||
          (marker >= 0xc9 && marker <= 0xcb) ||
          (marker >= 0xcd && marker <= 0xcf);
        if (isSof && i + 8 < buffer.length) {
          return {
            height: buffer.readUInt16BE(i + 5),
            width: buffer.readUInt16BE(i + 7)
          };
        }
        i += 2 + segLen;
      }
    }
  } catch (_) {}
  return null;
}

function isValidPortraitDimensions(dim, bytes) {
  if (bytes < 1800) return false;
  if (!dim || !dim.width || !dim.height) return bytes >= 3500;
  if (dim.width < 70 || dim.height < 80) return false;
  const ratio = dim.width / dim.height;
  // Portraits are vertical (0.5-0.95), square (1.0), or academic half-body press photo (up to 1.65)
  if (ratio < 0.42 || ratio > 1.7) return false;
  return true;
}

async function httpGet(url, referer = "", timeoutMs = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const parsed = new URL(url);
    const res = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      agent: parsed.protocol === "https:" ? permissiveHttpsAgent : standardHttpAgent,
      headers: {
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
        "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
        ...(referer ? { Referer: referer } : {})
      }
    });
    return res;
  } finally {
    clearTimeout(timer);
  }
}

const BAD_IMG_PATTERN = /logo|banner|header|footer|icon|qrcode|getqrcode|qr[_-]?code|wechat|weixin|weibo|beian|police|gov\.cn|badge|arrow|btn|button|bg[_.-]|background|default[_-]?avatar|nophoto|no[_-]?pic|blank|spacer|spinner|loading|\.svg($|\?)/i;

function extractCandidateImagesFromHtml(html, baseUrl, teacherName) {
  const $ = cheerio.load(html);
  const candidates = [];
  $("img").each((idx, el) => {
    const rawSrc = $(el).attr("src") || $(el).attr("data-src") || $(el).attr("orisrc") || $(el).attr(" _src");
    if (!rawSrc || rawSrc.startsWith("data:")) return;
    if (rawSrc.includes("+teacherInfo")) return;
    let absUrl;
    try {
      absUrl = new URL(rawSrc.trim(), baseUrl).href;
    } catch (_) {
      return;
    }
    const alt = ($(el).attr("alt") || "") + " " + ($(el).attr("title") || "");
    const cls = ($(el).attr("class") || "") + " " + ($(el).parent().attr("class") || "") + " " + ($(el).parent().parent().attr("class") || "");
    const wAttr = Number($(el).attr("width")) || 0;
    const hAttr = Number($(el).attr("height")) || 0;

    if (BAD_IMG_PATTERN.test(absUrl) || /二维码|logo|banner|公众号|微信/i.test(alt + " " + cls)) return;
    if ((wAttr && wAttr < 60) || (hAttr && hAttr < 60)) return;
    if (wAttr && hAttr && wAttr / hAttr > 1.8) return;

    let score = 10;
    if (teacherName && alt.includes(teacherName)) score += 45;
    const nearText = $(el).parent().text().slice(0, 120) + " " + $(el).parent().parent().text().slice(0, 160);
    if (teacherName && nearText.includes(teacherName)) score += 25;
    if (/__local\/|_upload\/|attachments\/|uploadfile|userfiles|teacher|faculty|avatar|photo|portrait|pic|head/i.test(absUrl + " " + cls)) score += 20;
    if (wAttr >= 100 && wAttr <= 500 && hAttr >= 120 && hAttr <= 650) score += 20;
    if (/vsb_content|v_news_content|teacher|profile|info|detail|main|content/i.test(cls)) score += 10;
    score -= Math.min(idx, 12);

    candidates.push({ url: absUrl, score, alt: alt.trim() });
  });

  candidates.sort((a, b) => b.score - a.score);
  const seen = new Set();
  return candidates.filter((c) => {
    if (seen.has(c.url)) return false;
    seen.add(c.url);
    return true;
  });
}

async function tryDownloadPortrait(imgUrl, referer, uniSlug) {
  try {
    const res = await httpGet(imgUrl, referer, 12000);
    if (!res.ok) return null;
    const buf = await res.buffer();
    if (!buf || buf.length < 1800 || buf.length > 15 * 1024 * 1024) return null;
    const sig = detectFileSignature(buf);
    if (!sig || !sig.mimeType.startsWith("image/")) return null;
    const dim = getImageDimensions(buf, sig.extension);
    if (!isValidPortraitDimensions(dim, buf.length)) return null;

    const digest = sha256(buf);
    const relPath = path.posix.join("media", uniSlug, `${digest}.${sig.extension}`);
    const absPath = path.join(COLLECTED_DIR, ...relPath.split("/"));
    ensureDirectory(path.dirname(absPath));
    if (!fs.existsSync(absPath)) {
      fs.writeFileSync(absPath, buf);
    }
    const contentType = (res.headers.get("content-type") || sig.mimeType).split(";")[0].trim();
    return {
      url: imgUrl,
      localPath: relPath,
      bytes: buf.length,
      sha256: digest,
      contentType,
      detectedContentType: sig.mimeType,
      dimensions: dim
    };
  } catch (_) {
    return null;
  }
}

async function fetchPageHtml(url, referer = "") {
  try {
    const res = await httpGet(url, referer, 12000);
    if (!res.ok) return null;
    const ct = res.headers.get("content-type") || "";
    if (!ct.includes("html") && !ct.includes("text") && !ct.includes("xml") && ct !== "") return null;
    const buf = await res.buffer();
    let html = buf.toString("utf8");
    if (/charset=["']?(gbk|gb2312|gb18030)/i.test(html.slice(0, 1200))) {
      try {
        html = new TextDecoder("gb18030").decode(buf);
      } catch (_) {}
    }
    return { html, finalUrl: res.url || url };
  } catch (_) {
    return null;
  }
}

async function findPortraitFromProfilePage(pageUrl, teacher, uniSlug) {
  const page = await fetchPageHtml(pageUrl);
  if (!page || !page.html) return null;
  if (!page.html.includes(teacher.name)) {
    // Still check if URL is an explicit personal homepage slug
  }
  const cands = extractCandidateImagesFromHtml(page.html, page.finalUrl, teacher.name);
  for (const c of cands.slice(0, 4)) {
    const dl = await tryDownloadPortrait(c.url, page.finalUrl, uniSlug);
    if (dl) {
      return { ...dl, sourcePageUrl: page.finalUrl, method: "official-profile" };
    }
  }
  return null;
}

// Build index of links { scholarName -> [profileUrls] } from college directory pages
async function buildCollegeDirectoryLinkIndex(targetNames) {
  const nameToUrls = new Map();
  const visitedDirs = new Set();
  const allSeeds = Object.values(COLLEGE_DIRECTORY_SEEDS).flat();

  async function scanDirPage(url, depth = 0) {
    if (visitedDirs.has(url) || depth > 1) return;
    visitedDirs.add(url);
    const page = await fetchPageHtml(url);
    if (!page) return;
    const $ = cheerio.load(page.html);
    const subDirLinks = [];

    $("a[href]").each((_, el) => {
      const text = $(el).text().replace(/\s+/g, "").trim();
      const href = $(el).attr("href");
      if (!href || href.startsWith("javascript:") || href.startsWith("#") || href.startsWith("mailto:")) return;
      let abs;
      try {
        abs = new URL(href, page.finalUrl).href;
      } catch (_) {
        return;
      }
      for (const name of targetNames) {
        if (text === name || (text.includes(name) && text.length <= name.length + 12)) {
          if (!nameToUrls.has(name)) nameToUrls.set(name, []);
          if (!nameToUrls.get(name).includes(abs)) nameToUrls.get(name).push(abs);
        }
      }
      if (depth === 0 && /师资|教授|教师|院士|博导|系|研究所|szdw|jsml/i.test(text + " " + href)) {
        try {
          if (new URL(abs).host === new URL(page.finalUrl).host) {
            subDirLinks.push(abs);
          }
        } catch (_) {}
      }
    });

    for (const sub of subDirLinks.slice(0, 6)) {
      await scanDirPage(sub, depth + 1);
    }
  }

  for (const seed of allSeeds) {
    await scanDirPage(seed, 0);
  }
  return nameToUrls;
}

// Authoritative Wikipedia & Baidu Baike fallback (strictly verified against university name!)
async function tryWikipediaPortrait(teacher, uniSlug) {
  const apiUrl = `https://zh.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(teacher.name)}&prop=pageimages|extracts&exintro=1&explaintext=1&pithumbsize=400&format=json`;
  try {
    const res = await httpGet(apiUrl, "https://zh.wikipedia.org/", 8000);
    if (!res.ok) return null;
    const data = await res.json();
    const pages = (data && data.query && data.query.pages) || {};
    for (const p of Object.values(pages)) {
      if (!p || p.missing !== undefined) continue;
      const extract = String(p.extract || "");
      const uniShort = teacher.collectionUniversity.replace("中国科学院", "");
      if (!extract.includes(teacher.collectionUniversity) && !extract.includes(uniShort)) continue;
      const thumb = p.thumbnail && p.thumbnail.source;
      if (thumb) {
        const dl = await tryDownloadPortrait(thumb, "https://zh.wikipedia.org/", uniSlug);
        if (dl) return { ...dl, sourcePageUrl: `https://zh.wikipedia.org/wiki/${encodeURIComponent(teacher.name)}`, method: "wikipedia" };
      }
    }
  } catch (_) {}
  return null;
}

async function tryBaikeVerifiedPortrait(teacher, uniSlug) {
  // Search Baike specifically or fetch /item/<name> and verify collectionUniversity appears in description
  const urlsToTry = [
    `https://baike.baidu.com/item/${encodeURIComponent(teacher.name)}`
  ];
  for (const bUrl of urlsToTry) {
    const page = await fetchPageHtml(bUrl, "https://baike.baidu.com/");
    if (!page || !page.html) continue;
    const $ = cheerio.load(page.html);
    // Check if there are polysemant links matching university
    const polyLinks = [];
    $("a[href*='/item/']").each((_, el) => {
      const t = $(el).text();
      const h = $(el).attr("href");
      if (h && (t.includes(teacher.collectionUniversity) || t.includes("教授") || t.includes("院士") || t.includes("研究员") || t.includes("学者"))) {
        try {
          polyLinks.push(new URL(h, page.finalUrl).href);
        } catch (_) {}
      }
    });

    const checkBaikeHtml = async (html, finalUrl) => {
      const $$ = cheerio.load(html);
      const metaDesc = ($$('meta[name="description"]').attr("content") || "") + " " + $$("body").text().slice(0, 3500);
      const uniKey = teacher.collectionUniversity.replace("中国科学院", "");
      if (!metaDesc.includes(teacher.collectionUniversity) && !metaDesc.includes(uniKey)) {
        return null;
      }
      const imgSources = [];
      const ogImg = $$('meta[property="og:image"]').attr("content");
      if (ogImg) imgSources.push(ogImg);
      $$(".summary-pic img, [class*='summaryPic'] img, [class*='abstractAlbum'] img").each((_, el) => {
        const s = $$(el).attr("src") || $$(el).attr("data-src");
        if (s) imgSources.push(s);
      });
      for (const rawImg of imgSources) {
        if (!rawImg || /logo|baike_logo|default/i.test(rawImg)) continue;
        let absImg;
        try {
          absImg = new URL(rawImg, finalUrl).href;
        } catch (_) {
          continue;
        }
        const dl = await tryDownloadPortrait(absImg, finalUrl, uniSlug);
        if (dl) return { ...dl, sourcePageUrl: finalUrl, method: "baike-verified" };
      }
      return null;
    };

    const directHit = await checkBaikeHtml(page.html, page.finalUrl);
    if (directHit) return directHit;

    for (const pLink of polyLinks.slice(0, 3)) {
      const subPage = await fetchPageHtml(pLink, page.finalUrl);
      if (subPage && subPage.html) {
        const subHit = await checkBaikeHtml(subPage.html, subPage.finalUrl);
        if (subHit) return subHit;
      }
    }
  }
  return null;
}

async function main() {
  global.window = {};
  eval(fs.readFileSync(path.join(ROOT, "assets/js/collected-data.js"), "utf8"));
  const col = global.window.KZ_COLLECTED_DATA;

  const results = {};
  let zjuDownloaded = 0;
  let realDownloaded = 0;
  let fzuExtraDownloaded = 0;

  // 1. Download all 50 ZJU portraits from local snapshot HTML
  const zjuTeachers = col.teachers.filter((t) => t.id.startsWith("teacher-zju-"));
  console.log(`Downloading ${zjuTeachers.length} ZJU official portraits...`);
  const zjuBatchSize = 6;
  for (let i = 0; i < zjuTeachers.length; i += zjuBatchSize) {
    const slice = zjuTeachers.slice(i, i + zjuBatchSize);
    await Promise.all(slice.map(async (t) => {
      const snapFile = path.join(SNAPSHOT_DIR, `${t.id}.json`);
      if (!fs.existsSync(snapFile)) return;
      const snap = JSON.parse(fs.readFileSync(snapFile, "utf8"));
      const body = (snap.home && snap.home.body) || "";
      const m = body.match(/<img[^>]+src=["']([^"']+)["'][^>]*width=["']174["']/i)
        || body.match(/<img[^>]+width=["']174["'][^>]*src=["']([^"']+)["']/i);
      if (!m) return;
      const imgUrl = new URL(m[1], snap.sourceUrl).href;
      const dl = await tryDownloadPortrait(imgUrl, snap.sourceUrl, "zju");
      if (dl) {
        results[t.id] = { teacherId: t.id, name: t.name, university: t.collectionUniversity, ...dl, sourcePageUrl: snap.sourceUrl, method: "zju-official-snapshot" };
        zjuDownloaded += 1;
      }
    }));
  }
  console.log(`ZJU downloaded: ${zjuDownloaded}/${zjuTeachers.length}`);

  // 2. Crawl college directories for newly added real scholars
  const realTeachers = col.teachers.filter((t) => t.id.startsWith("teacher-real-"));
  const fzuMissing = col.teachers.filter(
    (t) => t.id.startsWith("teacher-fzu-") && !(t.media || []).some((m) => m.status === "downloaded" && m.reviewStatus === "approved")
  );
  const needLookupNames = new Set(realTeachers.map((t) => t.name));
  console.log(`Scanning university faculty directories for ${needLookupNames.size} scholars...`);
  const dirIndex = await buildCollegeDirectoryLinkIndex(needLookupNames);
  console.log(`Directory index matched ${dirIndex.size} scholar names.`);

  for (const t of realTeachers) {
    const slug = UNI_SLUG[t.collectionUniversity] || "other";
    const candidatePages = [
      ...(DIRECT_PROFILE_CANDIDATES[t.id] || []),
      ...(dirIndex.get(t.name) || [])
    ];
    let hit = null;
    for (const pUrl of candidatePages) {
      hit = await findPortraitFromProfilePage(pUrl, t, slug);
      if (hit) break;
    }
    if (!hit) {
      hit = await tryWikipediaPortrait(t, slug);
    }
    if (!hit) {
      hit = await tryBaikeVerifiedPortrait(t, slug);
    }
    if (hit) {
      results[t.id] = { teacherId: t.id, name: t.name, university: t.collectionUniversity, ...hit };
      realDownloaded += 1;
      console.log(`  [OK] ${t.name} (${t.collectionUniversity}) via ${hit.method} -> ${hit.localPath} (${hit.dimensions ? `${hit.dimensions.width}x${hit.dimensions.height}` : hit.bytes})`);
    } else {
      console.log(`  [MISS] ${t.name} (${t.collectionUniversity})`);
    }
  }
  console.log(`Newly added scholars downloaded: ${realDownloaded}/${realTeachers.length}`);

  // 3. Also check if any of the 19 original FZU teachers without photos on ccds have verified portraits
  for (const t of fzuMissing) {
    const hit = (await tryWikipediaPortrait(t, "fzu")) || (await tryBaikeVerifiedPortrait(t, "fzu"));
    if (hit) {
      results[t.id] = { teacherId: t.id, name: t.name, university: t.collectionUniversity, ...hit };
      fzuExtraDownloaded += 1;
      console.log(`  [FZU-EXTRA OK] ${t.name} via ${hit.method} -> ${hit.localPath}`);
    }
  }
  console.log(`Original FZU extra downloaded: ${fzuExtraDownloaded}/${fzuMissing.length}`);

  // 4. Deduplicate shared hashes across different teachers (reject shared placeholder silhouettes!)
  const hashOwners = new Map();
  for (const item of Object.values(results)) {
    if (!hashOwners.has(item.sha256)) hashOwners.set(item.sha256, []);
    hashOwners.get(item.sha256).push(item.teacherId);
  }
  let sharedRejected = 0;
  for (const [hash, owners] of hashOwners.entries()) {
    if (owners.length > 1) {
      console.log(`Rejecting shared placeholder hash ${hash} across: ${owners.join(", ")}`);
      for (const tid of owners) {
        results[tid].rejectedAsSharedPlaceholder = true;
        sharedRejected += 1;
      }
    }
  }

  fs.writeFileSync(REPORT_FILE, JSON.stringify({
    generatedAt: new Date().toISOString(),
    summary: {
      zjuDownloaded,
      realDownloaded,
      fzuExtraDownloaded,
      sharedRejected,
      totalApprovedNew: Object.values(results).filter((r) => !r.rejectedAsSharedPlaceholder).length
    },
    items: results
  }, null, 2));
  console.log("Saved report to", REPORT_FILE);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

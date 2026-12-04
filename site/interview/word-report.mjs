const utf8 = new TextEncoder();
const mime = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

function crc32(bytes) {
  let crc = -1;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ -1) >>> 0;
}

function zip(files) {
  const entries = [];
  const directory = [];
  let offset = 0;
  let directorySize = 0;
  for (const [path, content] of Object.entries(files)) {
    const name = utf8.encode(path);
    const body = utf8.encode(content);
    const crc = crc32(body);
    const local = new Uint8Array(30 + name.length);
    const localView = new DataView(local.buffer);
    const central = new Uint8Array(46 + name.length);
    const centralView = new DataView(central.buffer);
    localView.setUint32(0,0x04034b50,true);
    centralView.setUint32(0,0x02014b50,true);
    centralView.setUint16(4,20,true);
    for (const [view,base] of [[localView,4],[centralView,6]]) {
      view.setUint16(base,20,true);
      view.setUint16(base + 8,0x21,true);
      view.setUint32(base + 10,crc,true);
      view.setUint32(base + 14,body.length,true);
      view.setUint32(base + 18,body.length,true);
      view.setUint16(base + 22,name.length,true);
    }
    centralView.setUint32(42,offset,true);
    local.set(name,30);
    central.set(name,46);
    entries.push(local,body);
    directory.push(central);
    offset += local.length + body.length;
    directorySize += central.length;
  }
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0,0x06054b50,true);
  end.setUint16(8,directory.length,true);
  end.setUint16(10,directory.length,true);
  end.setUint32(12,directorySize,true);
  end.setUint32(16,offset,true);
  return new Blob([...entries,...directory,end.buffer],{type:mime});
}

const xml = value => String(value).replace(/[^\u0009\u000A\u000D\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu,"")
  .replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");

export function wordReport(paragraphs,{rtl = false} = {}) {
  const content = paragraphs.flatMap(({text,level}) => String(text).split(/\r?\n/).map(line => {
    const heading = level ? '<w:b/><w:sz w:val="' + (level === 1 ? 34 : 26) + '"/><w:szCs w:val="' + (level === 1 ? 34 : 26) + '"/>' : "";
    return '<w:p><w:pPr>' + (rtl ? '<w:bidi/>' : '') + '<w:spacing w:after="130"/>' +
      (rtl ? '<w:jc w:val="right"/>' : '') + '</w:pPr><w:r><w:rPr>' + heading +
      (rtl ? "<w:rtl/>" : "") + '</w:rPr><w:t xml:space="preserve">' + xml(line) + '</w:t></w:r></w:p>';
  })).join("");
  return zip({
    "[Content_Types].xml":'<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
    "_rels/.rels":'<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
    "word/document.xml":'<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' + content +
      '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1000" w:right="1000" w:bottom="1000" w:left="1000"/></w:sectPr></w:body></w:document>',
  });
}

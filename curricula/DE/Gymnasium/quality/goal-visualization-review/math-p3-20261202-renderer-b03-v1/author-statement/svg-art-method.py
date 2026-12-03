def art(self,key,x,y,w,h,crop=None):
  img=Image.open(here/f'provider-{key}.png').convert('RGB')
  if crop:img=img.crop(crop)
  buf=BytesIO();img.save(buf,format='PNG');data=base64.b64encode(buf.getvalue()).decode()
  self.raw(f'<image x="{x}" y="{y}" width="{w}" height="{h}" preserveAspectRatio="xMidYMid meet" xlink:href="data:image/png;base64,{data}"/>')

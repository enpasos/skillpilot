"""Lossless construction of ten independently reviewable Hessen goal figures for rows 25–35."""
import base64, json, math, hashlib,re
from pathlib import Path
from html import escape
import ctypes as C
rsvg=C.CDLL('librsvg-2.so.2')
gdk=C.CDLL('libgdk_pixbuf-2.0.so.0')
gobj=C.CDLL('libgobject-2.0.so.0')
def foreign(lib,fn,rest,*args):
 f=getattr(lib,fn); f.restype=rest; f.argtypes=args; return f
rsvg_data=foreign(rsvg,'rsvg_handle_new_from_data',C.c_void_p,C.c_char_p,C.c_size_t,C.c_void_p)
pixbuf=foreign(rsvg,'rsvg_handle_get_pixbuf',C.c_void_p,C.c_void_p)
pixsave=foreign(gdk,'gdk_pixbuf_savev',C.c_int,C.c_void_p,C.c_char_p,C.c_char_p,C.c_void_p,C.c_void_p,C.c_void_p)
unref=foreign(gobj,'g_object_unref',None,C.c_void_p)
def rasterize(svg,fn):
 data=svg.encode();handle=rsvg_data(data,len(data),None);assert handle
 image=pixbuf(handle);assert image and pixsave(image,bytes(fn),'png'.encode(),None,None,None)
 unref(image);unref(handle)

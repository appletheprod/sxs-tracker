"""Single 640 dpi launcher PNG, resource id 0x7f010000."""
from dex import H,W
def chunk(kind,header,body):
 return H(kind,8+len(header))+W(8+len(header)+len(body))+header+body
def pool(value):
 raw=H(len(value))+value.encode('utf-16le')+H(0)
 return chunk(1,W(1,0,0,32,0),W(0)+raw+bytes(-len(raw)%4))
def resources(package):
 types=pool('mipmap')
 keys=pool('launcher')
 header=W(127)+package.encode('utf-16le').ljust(256,b'\0')+W(288,1,288+len(types),1,0)
 spec=chunk(0x202,W(1,1),W(0))
 config=W(64,0,0,640<<16)+bytes(48)
 entry=H(8,0)+W(0)+W(0x03000008,0)
 table=chunk(0x201,W(1,1,88)+config,W(0)+entry)
 return chunk(2,W(1),pool('res/mipmap/launcher.png')+chunk(0x200,header,types+keys+spec+table))

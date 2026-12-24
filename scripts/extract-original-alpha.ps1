param(
  [Parameter(Mandatory=$true)][string]$SourceImage,
  [Parameter(Mandatory=$true)][string]$EditorMask,
  [Parameter(Mandatory=$true)][string]$OutputImage
)
# The editor supplies alpha only. Never use its regenerated foreground RGB.
# Flood only external neutral backdrop; mask-supported white objects stay intact.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies @('System.Drawing.Common','System.Drawing.Primitives','System.Private.Windows.GdiPlus','System.Private.Windows.Core','System.Collections','System.Runtime') -TypeDefinition @'
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Collections.Generic;
public static class OriginalAlphaExtraction {
  public static string Extract(string source, string matte, string output) {
    using var src = new Bitmap(source);
    using var mask = new Bitmap(matte);
    if (src.Size != mask.Size) throw new ArgumentException("Mask must match the original canvas exactly.");
    int w = src.Width, h = src.Height, n = w*h;
    var pixels = new Color[n]; var a = new byte[n];
    var background = new bool[n]; var canFlood = new bool[n];
    var queue = new Queue<int>();
    int[] histogram = new int[256];
    for(int y=0;y<h;y++) for(int x=0;x<w;x++) {
      int i=y*w+x; pixels[i]=src.GetPixel(x,y); a[i]=mask.GetPixel(x,y).A; histogram[a[i]]++;
    }
    // Image editor's nominal opaque alpha may be 253 rather than 255.
    int opaque=255; while(opaque>240 && histogram[opaque]==0) opaque--;
    int support=opaque-8;
    for(int i=0;i<n;i++) {
      Color c=pixels[i]; int lo=Math.Min(c.R,Math.Min(c.G,c.B)), hi=Math.Max(c.R,Math.Max(c.G,c.B));
      canFlood[i] = lo>=230 && hi-lo<=16 && a[i]<support;
      int x=i%w,y=i/w;
      if(canFlood[i] && (x==0||y==0||x==w-1||y==h-1||a[i]<24)) {background[i]=true;queue.Enqueue(i);}
    }
    while(queue.Count>0) {
      int i=queue.Dequeue(),x=i%w,y=i/w;
      int[] next={x>0?i-1:-1,x<w-1?i+1:-1,y>0?i-w:-1,y<h-1?i+w:-1};
      foreach(int j in next) if(j>=0 && canFlood[j] && !background[j]) {background[j]=true;queue.Enqueue(j);}
    }
    int removed=0, kept=0, soft=0;
    using var dst=new Bitmap(w,h,PixelFormat.Format32bppArgb);
    for(int y=0;y<h;y++) for(int x=0;x<w;x++) {
      int i=y*w+x;Color c=pixels[i];int alpha;
      int lo=Math.Min(c.R,Math.Min(c.G,c.B)),hi=Math.Max(c.R,Math.Max(c.G,c.B));
      if(background[i]) alpha=0;
      else if(a[i]>=support || (hi-lo>22 && lo<230)) alpha=255;
      else alpha=Math.Min(255,(int)Math.Round(a[i]*255.0/opaque));
      // Remove low-confidence neutral studio floor shadow outside the cutout.
      if(a[i]<support && hi-lo<12 && lo>205) alpha=0;
      if(alpha==0)removed++;else if(alpha==255)kept++;else soft++;
      dst.SetPixel(x,y,Color.FromArgb(alpha,c.R,c.G,c.B));
    }
    dst.Save(output,ImageFormat.Png);
    return $"{w}x{h}; clear={removed}; opaque={kept}; antialias={soft}; RGB copied from original, never from editor";
  }
}
'@
$sourcePath=(Resolve-Path -LiteralPath $SourceImage).Path
$maskPath=(Resolve-Path -LiteralPath $EditorMask).Path
$outputPath=[IO.Path]::GetFullPath($OutputImage)
if(Test-Path -LiteralPath $outputPath){throw 'Output already exists; originals and earlier outputs must be preserved.'}
[OriginalAlphaExtraction]::Extract($sourcePath,$maskPath,$outputPath)

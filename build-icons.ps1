Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;

public class IconGenerator {
    public static Bitmap GenerateIcon(int size) {
        Bitmap bmp = new Bitmap(size, size, PixelFormat.Format32bppArgb);
        using (Graphics g = Graphics.FromImage(bmp)) {
            g.SmoothingMode = SmoothingMode.AntiAlias;
            g.InterpolationMode = InterpolationMode.HighQualityBicubic;
            g.PixelOffsetMode = PixelOffsetMode.HighQuality;
            g.Clear(Color.Transparent);

            float s = (float)size / 256.0f;

            // 1. Squircle background
            RectangleF rect = new RectangleF(10f * s, 10f * s, 236f * s, 236f * s);
            float radius = 50f * s;
            float d = radius * 2f;
            using (GraphicsPath path = new GraphicsPath()) {
                path.AddArc(rect.X, rect.Y, d, d, 180f, 90f);
                path.AddArc(rect.Right - d, rect.Y, d, d, 270f, 90f);
                path.AddArc(rect.Right - d, rect.Bottom - d, d, d, 0f, 90f);
                path.AddArc(rect.X, rect.Bottom - d, d, d, 90f, 90f);
                path.CloseFigure();

                using (LinearGradientBrush brush = new LinearGradientBrush(
                    new PointF(0, 0), new PointF(size, size),
                    Color.FromArgb(255, 2, 62, 138),   // #023E8A
                    Color.FromArgb(255, 0, 119, 182)   // #0077B6
                )) {
                    g.FillPath(brush, path);
                }

                // Glowing border
                using (Pen rimPen = new Pen(Color.FromArgb(210, 144, 224, 239), 5f * s)) {
                    g.DrawPath(rimPen, path);
                }
            }

            // 2. Orbital atomic rings (Science)
            using (Pen orbit1 = new Pen(Color.FromArgb(210, 56, 189, 248), 4f * s)) {
                GraphicsState gs1 = g.Save();
                g.TranslateTransform(128f * s, 138f * s);
                g.RotateTransform(35f);
                g.DrawEllipse(orbit1, -80f * s, -28f * s, 160f * s, 56f * s);
                g.Restore(gs1);
            }

            using (Pen orbit2 = new Pen(Color.FromArgb(190, 173, 232, 244), 4f * s)) {
                GraphicsState gs2 = g.Save();
                g.TranslateTransform(128f * s, 138f * s);
                g.RotateTransform(-35f);
                g.DrawEllipse(orbit2, -80f * s, -28f * s, 160f * s, 56f * s);
                g.Restore(gs2);
            }

            // 3. Graduation Mortarboard Cap
            using (SolidBrush capBrush = new SolidBrush(Color.White)) {
                PointF[] cap = new PointF[] {
                    new PointF(128f * s, 66f * s),
                    new PointF(196f * s, 94f * s),
                    new PointF(128f * s, 122f * s),
                    new PointF(60f * s, 94f * s)
                };
                g.FillPolygon(capBrush, cap);

                PointF[] skull = new PointF[] {
                    new PointF(92f * s, 108f * s),
                    new PointF(164f * s, 108f * s),
                    new PointF(154f * s, 130f * s),
                    new PointF(102f * s, 130f * s)
                };
                g.FillPolygon(capBrush, skull);
            }

            // Golden tassel
            using (Pen tasselPen = new Pen(Color.FromArgb(255, 251, 191, 36), 3.5f * s)) {
                g.DrawLine(tasselPen, 128f * s, 94f * s, 194f * s, 115f * s);
                g.DrawLine(tasselPen, 194f * s, 115f * s, 196f * s, 138f * s);
            }
            using (SolidBrush tasselDot = new SolidBrush(Color.FromArgb(255, 251, 191, 36))) {
                g.FillEllipse(tasselDot, 191f * s, 136f * s, 10f * s, 14f * s);
            }

            // 4. Central Glowing Atom Core
            using (SolidBrush core = new SolidBrush(Color.FromArgb(255, 56, 189, 248))) {
                g.FillEllipse(core, 118f * s, 146f * s, 20f * s, 20f * s);
            }
            using (SolidBrush coreCenter = new SolidBrush(Color.White)) {
                g.FillEllipse(coreCenter, 123f * s, 151f * s, 10f * s, 10f * s);
            }

            // 5. Open study book curve
            using (Pen book = new Pen(Color.FromArgb(255, 240, 249, 255), 4.5f * s)) {
                g.DrawBezier(book,
                    128f * s, 204f * s,
                    110f * s, 192f * s,
                    90f * s, 194f * s,
                    68f * s, 188f * s);
                g.DrawBezier(book,
                    128f * s, 204f * s,
                    146f * s, 192f * s,
                    166f * s, 194f * s,
                    188f * s, 188f * s);
            }
        }
        return bmp;
    }

    public static void SaveIco(Bitmap bmp, string path) {
        IntPtr hIcon = bmp.GetHicon();
        using (Icon icon = Icon.FromHandle(hIcon)) {
            using (FileStream fs = new FileStream(path, FileMode.Create)) {
                icon.Save(fs);
            }
        }
    }
}
"@

$targetDir = "E:\personal app builds"
$bmp512 = [IconGenerator]::GenerateIcon(512)
$bmp512.Save("$targetDir\icon-512.png", [System.Drawing.Imaging.ImageFormat]::Png)

$bmp192 = [IconGenerator]::GenerateIcon(192)
$bmp192.Save("$targetDir\icon-192.png", [System.Drawing.Imaging.ImageFormat]::Png)

$bmp256 = [IconGenerator]::GenerateIcon(256)
$bmp256.Save("$targetDir\icon.png", [System.Drawing.Imaging.ImageFormat]::Png)

[IconGenerator]::SaveIco($bmp256, "$targetDir\app-icon.ico")

Write-Host "SUCCESS: Generated icon.png, icon-192.png, icon-512.png, and app-icon.ico!"

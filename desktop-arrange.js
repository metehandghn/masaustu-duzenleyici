// Masaüstü simgelerini Windows'un kendi "Sıralama ölçütü" özelliğiyle düzenler.
// Explorer'ın masaüstü görünümüne (IFolderView2) COM üzerinden ulaşır; bu, masaüstünde
// sağ tık → Sıralama ölçütü → Ad/Öğe türü… seçmekle aynı şeydir. Dosyalara dokunmaz,
// sadece simgelerin yerini değiştirir.
const { spawn } = require('child_process');
const { t } = require('./i18n');

const CSHARP = String.raw`
using System;
using System.Runtime.InteropServices;

[StructLayout(LayoutKind.Sequential)]
public struct PROPERTYKEY { public Guid fmtid; public uint pid; }

[StructLayout(LayoutKind.Sequential)]
public struct SORTCOLUMN { public PROPERTYKEY propkey; public int direction; }

[ComImport, Guid("85CB6900-4D95-11CF-960C-0080C7F4EE85"), InterfaceType(ComInterfaceType.InterfaceIsDual)]
public interface IShellWindowsX {
  void _getCount(); void _Item(); void _NewEnum(); void _Register(); void _RegisterPending();
  void _Revoke(); void _OnNavigate(); void _OnActivated();
  [return: MarshalAs(UnmanagedType.IDispatch)]
  object FindWindowSW([MarshalAs(UnmanagedType.Struct)] ref object pvarLoc,
                      [MarshalAs(UnmanagedType.Struct)] ref object pvarLocRoot,
                      int swClass, out int pHwnd, int swfwOptions);
}

[ComImport, Guid("6D5140C1-7436-11CE-8034-00AA006009FA"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
public interface IOleServiceProviderX {
  [PreserveSig] int QueryService(ref Guid guidService, ref Guid riid, [MarshalAs(UnmanagedType.IUnknown)] out object ppv);
}

[ComImport, Guid("000214E2-0000-0000-C000-000000000046"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
public interface IShellBrowserX {
  void _GetWindow(); void _ContextSensitiveHelp();
  void _InsertMenusSB(); void _SetMenuSB(); void _RemoveMenusSB(); void _SetStatusTextSB();
  void _EnableModelessSB(); void _TranslateAcceleratorSB(); void _BrowseObject();
  void _GetViewStateStream(); void _GetControlWindow(); void _SendControlMsg();
  [PreserveSig] int QueryActiveShellView([MarshalAs(UnmanagedType.IUnknown)] out object ppshv);
}

[ComImport, Guid("1af3a467-214f-4298-908e-06b03e0b39f9"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
public interface IFolderView2X {
  // IFolderView
  void _GetCurrentViewMode(); void _SetCurrentViewMode(); void _GetFolder(); void _Item();
  void _ItemCount(); void _Items(); void _GetSelectionMarkedItem(); void _GetFocusedItem();
  void _GetItemPosition(); void _GetSpacing(); void _GetDefaultSpacing(); void _GetAutoArrange();
  void _SelectItem(); void _SelectAndPositionItems();
  // IFolderView2 (shobjidl_core.h sırası)
  void _SetGroupBy(); void _GetGroupBy(); void _SetViewProperty(); void _GetViewProperty();
  void _SetTileViewProperties(); void _SetExtendedTileViewProperties(); void _SetText();
  [PreserveSig] int SetCurrentFolderFlags(uint dwMask, uint dwFlags);
  [PreserveSig] int GetCurrentFolderFlags(out uint pdwFlags);
  [PreserveSig] int GetSortColumnCount(out int pcColumns);
  [PreserveSig] int SetSortColumns([In, MarshalAs(UnmanagedType.LPArray, SizeParamIndex = 1)] SORTCOLUMN[] rgSortColumns, int cColumns);
  [PreserveSig] int GetSortColumns([Out, MarshalAs(UnmanagedType.LPArray, SizeParamIndex = 1)] SORTCOLUMN[] rgSortColumns, int cColumns);
}

public static class DesktopArranger {
  const int SWC_DESKTOP = 8;
  const int SWFO_NEEDDISPATCH = 1;
  const uint FWF_AUTOARRANGE = 0x00000001;
  const uint FWF_SNAPTOGRID = 0x00080000;

  static void Check(int hr, string step) {
    if (hr < 0) throw new Exception(step + " başarısız (0x" + hr.ToString("X8") + ")");
  }

  static string step = "başlangıç";

  public static string Arrange(string mode, int auto) {
    try { return ArrangeCore(mode, auto); }
    catch (Exception ex) {
      Exception e = ex; while (e.InnerException != null) e = e.InnerException;
      throw new Exception("[" + step + "] " + e.GetType().Name + ": " + e.Message);
    }
  }

  static string ArrangeCore(string mode, int auto) {
    step = "ShellWindows";
    Type t = Type.GetTypeFromCLSID(new Guid("9BA05972-F6A8-11CF-A442-00A0C90A8F39"));
    IShellWindowsX windows = (IShellWindowsX)Activator.CreateInstance(t);
    object loc = 0;          // CSIDL_DESKTOP
    object root = null;      // VT_EMPTY
    int hwnd;
    step = "FindWindowSW";
    object disp = windows.FindWindowSW(ref loc, ref root, SWC_DESKTOP, out hwnd, SWFO_NEEDDISPATCH);
    if (disp == null) throw new Exception("Masaüstü penceresi bulunamadı");

    Guid sidTop = new Guid("4C96BE40-915C-11CF-99D3-00AA004AE837");
    Guid iidBrowser = new Guid("000214E2-0000-0000-C000-000000000046");
    step = "QueryService";
    object browserObj;
    Check(((IOleServiceProviderX)disp).QueryService(ref sidTop, ref iidBrowser, out browserObj), "QueryService");
    step = "QueryActiveShellView";
    object viewObj;
    Check(((IShellBrowserX)browserObj).QueryActiveShellView(out viewObj), "QueryActiveShellView");
    step = "IFolderView2";
    IFolderView2X view = (IFolderView2X)viewObj;

    if (mode == "query") {
      step = "GetCurrentFolderFlags";
      uint cur;
      Check(view.GetCurrentFolderFlags(out cur), "GetCurrentFolderFlags");
      return (cur & FWF_AUTOARRANGE) != 0 ? "auto=1" : "auto=0";
    }

    Guid fmt = new Guid("B725F130-47EF-101A-A5F1-02608C9EEBAC");
    uint pid = 10;                                  // Ad
    if (mode == "type") pid = 4;                    // Öğe türü
    else if (mode == "date") pid = 14;              // Değiştirme tarihi
    else if (mode == "added") pid = 15;             // Oluşturulma tarihi (masaüstüne indirildiği/kopyalandığı an)
    else if (mode == "size") pid = 12;              // Boyut

    // Hizalama açık olsun; otomatik düzenleme kullanıcının seçimine göre
    uint mask = FWF_SNAPTOGRID;
    uint flags = FWF_SNAPTOGRID;
    if (auto >= 0) { mask |= FWF_AUTOARRANGE; if (auto == 1) flags |= FWF_AUTOARRANGE; }
    step = "SetCurrentFolderFlags";
    Check(view.SetCurrentFolderFlags(mask, flags), "SetCurrentFolderFlags");

    SORTCOLUMN[] cols = new SORTCOLUMN[1];
    cols[0].propkey.fmtid = fmt;
    cols[0].propkey.pid = pid;
    cols[0].direction = (mode == "date" || mode == "added" || mode == "size") ? -1 : 1; // yeniler / büyükler önce

    // Aynı sıralama tekrar verilirse Explorer yeniden dizmiyor (yeni simge sonda kalıyor).
    // Önce farklı bir ölçüte geçip Explorer'ın bunu işlemesini bekle, sonra istenene dön.
    // Explorer arka arkaya gelen ikinci isteği bazen yutuyor; bu yüzden sonucu okuyup gerekirse tekrar dene.
    step = "SetSortColumns(geçici)";
    SORTCOLUMN[] tmp = new SORTCOLUMN[1];
    tmp[0].propkey.fmtid = fmt;
    tmp[0].propkey.pid = (pid == 10) ? 4u : 10u;
    tmp[0].direction = 1;
    view.SetSortColumns(tmp, 1);
    WaitFor(view, tmp[0]);

    step = "SetSortColumns";
    for (int k = 0; k < 6; k++) {
      Check(view.SetSortColumns(cols, 1), "SetSortColumns");
      if (WaitFor(view, cols[0])) return "ok";
    }
    throw new Exception("Explorer sıralamayı uygulamadı");
  }

  // Görünümün sıralaması istenen hale gelene kadar en fazla ~1 sn bekler
  static bool WaitFor(IFolderView2X view, SORTCOLUMN want) {
    for (int i = 0; i < 10; i++) {
      System.Threading.Thread.Sleep(100);
      int n;
      if (view.GetSortColumnCount(out n) < 0 || n < 1) continue;
      SORTCOLUMN[] cur = new SORTCOLUMN[n];
      if (view.GetSortColumns(cur, n) < 0) continue;
      if (cur[0].propkey.pid == want.propkey.pid && cur[0].propkey.fmtid == want.propkey.fmtid
          && cur[0].direction == want.direction) {
        System.Threading.Thread.Sleep(150); // dizme bitsin
        return true;
      }
    }
    return false;
  }
}
`;

const MODES = new Set(['name', 'type', 'date', 'added', 'size', 'query']);

/**
 * mode: 'name' | 'type' | 'date' | 'added' | 'size'
 * auto: -1 dokunma, 0 kapat, 1 aç (Otomatik düzenle)
 */
// Masaüstünde "Simgeleri otomatik düzenle" açık mı? Hiçbir şeyi değiştirmez.
function getAutoArrange() {
  return arrangeDesktop('query', -1).then(r => (r.ok ? r.autoArrange : undefined));
}

function arrangeDesktop(mode = 'type', auto = -1) {
  return new Promise((resolve) => {
    if (process.platform !== 'win32') return resolve({ ok: false, error: t('errWinOnly') });
    if (!MODES.has(mode)) mode = 'type';
    auto = auto === 1 ? 1 : auto === 0 ? 0 : -1;

    const ps = [
      '$ErrorActionPreference = "Stop"',
      '[Console]::OutputEncoding = [Text.Encoding]::UTF8',
      'try {',
      "Add-Type -Language CSharp -TypeDefinition @'",
      CSHARP,
      "'@",
      `  $r = [DesktopArranger]::Arrange('${mode}', ${auto})`,
      '  Write-Output ("OK " + $r)',
      '} catch { $e = $_.Exception; while ($e.InnerException) { $e = $e.InnerException }; [Console]::Error.WriteLine("HATA: " + $e.Message); exit 1 }',
    ].join('\r\n');
    const encoded = Buffer.from(ps, 'utf16le').toString('base64');

    const child = spawn('powershell.exe',
      ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-STA', '-EncodedCommand', encoded],
      { windowsHide: true });
    let out = '', err = '';
    child.stdout.on('data', d => { out += d; });
    child.stderr.on('data', d => { err += d; });
    const timer = setTimeout(() => { child.kill(); resolve({ ok: false, error: t('errTimeout') }); }, 30000);
    child.on('error', e => { clearTimeout(timer); resolve({ ok: false, error: e.message }); });
    child.on('close', code => {
      clearTimeout(timer);
      if (code === 0 && out.includes('OK')) {
        const m = out.match(/auto=([01])/);
        resolve({ ok: true, autoArrange: m ? m[1] === '1' : undefined });
      }
      else {
        const text = (err || out || 'Bilinmeyen hata').trim();
        const line = text.split(/\r?\n/).find(l => l.startsWith('HATA:'));
        resolve({ ok: false, error: (line || text.split(/\r?\n/)[0]).replace(/^HATA:\s*/, '').slice(0, 400) });
      }
    });
  });
}

// Explorer'a "bu klasörler değişti, yeniden çiz" der (SHChangeNotify).
// OneDrive'a bağlı masaüstünde taşınan dosyaların simgesi bazen ekranda kalıyor; bu onu giderir.
const REFRESH_CS = String.raw`
using System;
using System.Runtime.InteropServices;
public static class ShellRefresh {
  [DllImport("shell32.dll", CharSet = CharSet.Unicode)]
  static extern void SHChangeNotify(int wEventId, uint uFlags, string dwItem1, IntPtr dwItem2);
  const int SHCNE_UPDATEDIR = 0x00001000;
  const int SHCNE_ASSOCCHANGED = 0x08000000;
  const uint SHCNF_PATHW = 0x0005;
  const uint SHCNF_FLUSHNOWAIT = 0x3000;
  public static void Refresh(string[] dirs) {
    foreach (string d in dirs) SHChangeNotify(SHCNE_UPDATEDIR, SHCNF_PATHW | SHCNF_FLUSHNOWAIT, d, IntPtr.Zero);
    SHChangeNotify(SHCNE_ASSOCCHANGED, SHCNF_FLUSHNOWAIT, null, IntPtr.Zero);
  }
}
`;

let refreshTimer = null;
let pendingDirs = new Set();

// Birkaç taşıma art arda gelirse tek seferde yeniler
function refreshShell(dirs) {
  if (process.platform !== 'win32') return;
  (dirs || []).filter(Boolean).forEach(d => pendingDirs.add(d));
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(() => {
    const list = [...pendingDirs];
    pendingDirs = new Set();
    const arr = list.map(d => "'" + d.replace(/'/g, "''") + "'").join(',');
    const ps = [
      "Add-Type -Language CSharp -TypeDefinition @'", REFRESH_CS, "'@",
      `[ShellRefresh]::Refresh([string[]]@(${arr}))`,
    ].join('\r\n');
    const child = spawn('powershell.exe',
      ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', Buffer.from(ps, 'utf16le').toString('base64')],
      { windowsHide: true, stdio: 'ignore' });
    child.on('error', () => {});
  }, 400);
}

// Explorer'a tek tek "şu dosya eklendi / silindi" der.
// Bazı bilgisayarlarda (özellikle OneDrive'a bağlı masaüstünde) Explorer, başka programların
// oluşturduğu dosyaların haberini alamıyor: dosya klasörde var ama masaüstünde görünmüyor,
// F5 de çözmüyor. Gezgin'in kendi kopyalama işleminde yaptığı bildirimi biz yapınca simge hemen çıkar.
// Aynı şekilde taşınan dosyaların masaüstünde "hayalet" simgesi kalmaz.
const NOTIFY_CS = String.raw`
using System;
using System.Runtime.InteropServices;
public static class ShellItemNotify {
  [DllImport("shell32.dll", CharSet = CharSet.Unicode)]
  static extern void SHChangeNotify(int wEventId, uint uFlags, string dwItem1, IntPtr dwItem2);
  public static void Send(int[] events, string[] paths) {
    for (int i = 0; i < paths.Length; i++) SHChangeNotify(events[i], 0x0005 | 0x3000, paths[i], IntPtr.Zero);
  }
}
`;
const EVENTS = { create: 0x2, delete: 0x4, mkdir: 0x8, rmdir: 0x10 };

/** changes: [{ type: 'create'|'delete'|'mkdir'|'rmdir', path }] */
async function notifyShell(changes) {
  if (process.platform !== 'win32') return;
  const all = (changes || []).filter(c => c && c.path && EVENTS[c.type]);
  // Komut satırı uzunluk sınırını aşmamak için parça parça gönder
  for (let i = 0; i < all.length; i += 25) await notifyChunk(all.slice(i, i + 25));
}

function notifyChunk(list) {
  const q = s => "'" + String(s).replace(/'/g, "''") + "'";
  const ps = [
    "Add-Type -Language CSharp -TypeDefinition @'", NOTIFY_CS, "'@",
    `[ShellItemNotify]::Send([int[]]@(${list.map(c => EVENTS[c.type]).join(',')}), [string[]]@(${list.map(c => q(c.path)).join(',')}))`,
  ].join('\r\n');
  const child = spawn('powershell.exe',
    ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', Buffer.from(ps, 'utf16le').toString('base64')],
    { windowsHide: true, stdio: 'ignore' });
  return new Promise((resolve) => {
    child.on('error', () => resolve());
    child.on('close', () => resolve()); // bildirim Explorer'a ulaştı
  });
}

module.exports = { arrangeDesktop, getAutoArrange, refreshShell, notifyShell, CSHARP };

using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

internal static class DutyLantern
{
    [STAThread]
    private static void Main()
    {
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        Application.Run(new LanternWindow());
    }
}

internal sealed class LanternWindow : Form
{
    private static readonly Uri Home = new Uri("https://firegod1991.github.io/duty-lantern/");
    private const string RuntimeDownload = "https://developer.microsoft.com/microsoft-edge/webview2/";
    private static readonly Dictionary<string, string> Mime = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
    {
        { ".html", "text/html; charset=utf-8" }, { ".css", "text/css; charset=utf-8" },
        { ".js", "text/javascript; charset=utf-8" }, { ".webmanifest", "application/manifest+json" },
        { ".svg", "image/svg+xml" }, { ".png", "image/png" }, { ".woff2", "font/woff2" },
    };

    private readonly WebView2 view = new WebView2 { Dock = DockStyle.Fill };
    private readonly Button retry = new Button { Text = "Check for updates online", AutoSize = true };
    private readonly FlowLayoutPanel banner = new FlowLayoutPanel
    {
        Dock = DockStyle.Top, Height = 42, Padding = new Padding(8, 5, 8, 4), Visible = false,
        BackColor = Color.FromArgb(247, 245, 237),
    };
    private readonly string siteFolder = Path.GetFullPath(Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "site"));
    private bool bundled;

    internal LanternWindow()
    {
        Text = "Duty Lantern";
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        StartPosition = FormStartPosition.CenterScreen;
        ClientSize = new Size(1100, 760);
        MinimumSize = new Size(375, 500);
        AutoScaleMode = AutoScaleMode.Dpi;
        banner.Controls.Add(new Label { Text = "Offline copy", AutoSize = true, Margin = new Padding(4, 7, 10, 4) });
        banner.Controls.Add(retry);
        retry.Click += delegate { LoadOnline(); };
        Controls.Add(view);
        Controls.Add(banner);
        Shown += Initialize;
    }

    private async void Initialize(object sender, EventArgs args)
    {
        try
        {
            var dataFolder = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Duty Lantern", "WebView");
            var environment = await CoreWebView2Environment.CreateAsync(null, dataFolder);
            await view.EnsureCoreWebView2Async(environment);
            var core = view.CoreWebView2;
            core.Settings.AreHostObjectsAllowed = false;
            core.Settings.IsWebMessageEnabled = false;
            core.Settings.AreDevToolsEnabled = false;
            core.Settings.IsPasswordAutosaveEnabled = false;
            core.Settings.IsGeneralAutofillEnabled = false;
            core.NavigationStarting += delegate(object source, CoreWebView2NavigationStartingEventArgs e)
            {
                Uri target;
                if (Uri.TryCreate(e.Uri, UriKind.Absolute, out target) && IsAppUrl(target)) return;
                e.Cancel = true;
                if (e.IsUserInitiated) OpenExternal(e.Uri);
            };
            core.NewWindowRequested += delegate(object source, CoreWebView2NewWindowRequestedEventArgs e)
            {
                e.Handled = true;
                if (e.IsUserInitiated) OpenExternal(e.Uri);
            };
            core.PermissionRequested += delegate(object source, CoreWebView2PermissionRequestedEventArgs e)
            {
                e.State = CoreWebView2PermissionState.Deny;
            };
            core.AddWebResourceRequestedFilter(Home.AbsoluteUri + "*", CoreWebView2WebResourceContext.All);
            core.WebResourceRequested += ReadBundledResource;
            core.NavigationCompleted += delegate(object source, CoreWebView2NavigationCompletedEventArgs e)
            {
                if (e.IsSuccess || bundled || e.WebErrorStatus == CoreWebView2WebErrorStatus.OperationCanceled) return;
                bundled = true;
                banner.Visible = true;
                core.Navigate(Home.AbsoluteUri);
            };
            LoadOnline();
        }
        catch (WebView2RuntimeNotFoundException)
        {
            if (MessageBox.Show(this, "Duty Lantern needs the Microsoft Edge WebView2 Runtime. Open Microsoft’s download page?",
                Text, MessageBoxButtons.YesNo, MessageBoxIcon.Information) == DialogResult.Yes) OpenExternal(RuntimeDownload);
            Close();
        }
        catch (Exception ex)
        {
            MessageBox.Show(this, "Duty Lantern couldn’t start. " + ex.Message, Text, MessageBoxButtons.OK, MessageBoxIcon.Error);
            Close();
        }
    }

    private void LoadOnline()
    {
        bundled = false;
        banner.Visible = false;
        view.CoreWebView2.Navigate(Home.AbsoluteUri);
    }

    private static bool IsAppUrl(Uri target)
    {
        return target.Scheme == Uri.UriSchemeHttps && target.Host == Home.Host && target.Port == 443 &&
            target.UserInfo.Length == 0 && target.AbsolutePath.StartsWith(Home.AbsolutePath, StringComparison.Ordinal);
    }

    private void ReadBundledResource(object sender, CoreWebView2WebResourceRequestedEventArgs e)
    {
        Uri target;
        if (!bundled || e.Request.Method != "GET" || !Uri.TryCreate(e.Request.Uri, UriKind.Absolute, out target) || !IsAppUrl(target)) return;

        var name = Uri.UnescapeDataString(target.AbsolutePath.Substring(Home.AbsolutePath.Length));
        if (name.Length == 0) name = "index.html";
        if (name == "sw.js") return;
        if (name.IndexOfAny(new[] { '\\', ':', '\0' }) >= 0) return;
        var path = Path.GetFullPath(Path.Combine(siteFolder, name.Replace('/', Path.DirectorySeparatorChar)));
        string mime;
        if (!path.StartsWith(siteFolder + Path.DirectorySeparatorChar, StringComparison.OrdinalIgnoreCase) ||
            !Mime.TryGetValue(Path.GetExtension(path), out mime) || !File.Exists(path)) return;

        var headers = "Content-Type: " + mime + "\r\nCache-Control: no-store";
        e.Response = view.CoreWebView2.Environment.CreateWebResourceResponse(new MemoryStream(File.ReadAllBytes(path)), 200, "OK", headers);
    }

    private static void OpenExternal(string raw)
    {
        Uri url;
        if (!Uri.TryCreate(raw, UriKind.Absolute, out url) || (url.Scheme != Uri.UriSchemeHttps && url.Scheme != "tel")) return;
        try { Process.Start(new ProcessStartInfo(url.AbsoluteUri) { UseShellExecute = true }); }
        catch (System.ComponentModel.Win32Exception) { MessageBox.Show("Windows couldn’t open this link.", "Duty Lantern"); }
    }
}

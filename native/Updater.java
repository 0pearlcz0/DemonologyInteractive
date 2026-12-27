package eu.pearlhosting.demonologyinteractive;

import android.content.Intent;
import android.content.pm.PackageInfo;
import android.net.Uri;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.InputStream;
import java.net.URL;
import java.nio.file.Files;
import java.nio.file.StandardCopyOption;

@CapacitorPlugin(name = "Updater")
public class Updater extends Plugin {
    private File apk() {
        return new File(getContext().getCacheDir(), "update.apk");
    }

    private long installed() throws Exception {
        return getContext().getPackageManager().getPackageInfo(getContext().getPackageName(), 0).getLongVersionCode();
    }

    // Delete the downloaded APK once it has been installed.
    @Override
    public void load() {
        try {
            if (!apk().exists()) return;
            PackageInfo info = getContext().getPackageManager().getPackageArchiveInfo(apk().getPath(), 0);
            if (info == null || info.getLongVersionCode() <= installed()) apk().delete();
        } catch (Exception ignored) {}
    }

    @PluginMethod
    public void keepOn(PluginCall call) {
        boolean on = Boolean.TRUE.equals(call.getBoolean("on"));
        getActivity().runOnUiThread(() -> {
            int flag = android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON;
            if (on) getActivity().getWindow().addFlags(flag);
            else getActivity().getWindow().clearFlags(flag);
        });
        call.resolve();
    }

    @PluginMethod
    public void version(PluginCall call) {
        try {
            call.resolve(new JSObject().put("code", installed()));
        } catch (Exception e) {
            call.reject(e.getMessage());
        }
    }

    @PluginMethod
    public void install(PluginCall call) {
        if (!getContext().getPackageManager().canRequestPackageInstalls()) {
            getActivity().startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                Uri.parse("package:" + getContext().getPackageName())));
            call.reject("permission");
            return;
        }
        new Thread(() -> {
            try {
                File part = new File(getContext().getCacheDir(), "update.part");
                try (InputStream in = new URL(call.getString("url")).openStream()) {
                    Files.copy(in, part.toPath(), StandardCopyOption.REPLACE_EXISTING);
                }
                Files.move(part.toPath(), apk().toPath(), StandardCopyOption.REPLACE_EXISTING);
                Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", apk());
                getActivity().startActivity(new Intent(Intent.ACTION_VIEW)
                    .setDataAndType(uri, "application/vnd.android.package-archive")
                    .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION));
                call.resolve();
            } catch (Exception e) {
                call.reject(e.getMessage());
            }
        }).start();
    }
}

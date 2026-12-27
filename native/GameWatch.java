package eu.pearlhosting.demonologyinteractive;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Context;
import android.content.SharedPreferences;
import androidx.annotation.NonNull;
import androidx.work.ExistingPeriodicWorkPolicy;
import androidx.work.PeriodicWorkRequest;
import androidx.work.WorkManager;
import androidx.work.Worker;
import androidx.work.WorkerParameters;
import java.io.InputStream;
import java.net.URL;
import java.util.Scanner;
import java.util.concurrent.TimeUnit;
import org.json.JSONObject;

// Checks the wiki Update Log in the background and notifies about new edits.
public class GameWatch extends Worker {
    public GameWatch(@NonNull Context context, @NonNull WorkerParameters params) {
        super(context, params);
    }

    static void schedule(Context context) {
        WorkManager.getInstance(context).enqueueUniquePeriodicWork("game-watch", ExistingPeriodicWorkPolicy.KEEP,
            new PeriodicWorkRequest.Builder(GameWatch.class, 15, TimeUnit.MINUTES).build());
    }

    @NonNull
    @Override
    public Result doWork() {
        try (InputStream in = new URL("https://demonology.fandom.com/api.php?format=json&action=query&prop=info&titles=Update_Log").openStream()) {
            JSONObject pages = new JSONObject(new Scanner(in, "UTF-8").useDelimiter("\\A").next())
                .getJSONObject("query").getJSONObject("pages");
            long revision = pages.getJSONObject(pages.keys().next()).getLong("lastrevid");
            SharedPreferences prefs = getApplicationContext().getSharedPreferences("watch", Context.MODE_PRIVATE);
            long last = prefs.getLong("revision", 0);
            prefs.edit().putLong("revision", revision).apply();
            if (last != 0 && revision != last) notifyUpdate();
            return Result.success();
        } catch (Exception e) {
            return Result.retry();
        }
    }

    private void notifyUpdate() {
        Context c = getApplicationContext();
        NotificationManager manager = c.getSystemService(NotificationManager.class);
        manager.createNotificationChannel(new NotificationChannel("game", "Game updates", NotificationManager.IMPORTANCE_DEFAULT));
        boolean cs = java.util.Locale.getDefault().getLanguage().equals("cs");
        manager.notify(1, new Notification.Builder(c, "game")
            .setSmallIcon(c.getApplicationInfo().icon)
            .setContentTitle("Demonology")
            .setContentText(cs ? "Update log se změnil" : "The update log has changed")
            .build());
    }
}

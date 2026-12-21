# Medical Fight: Firestore rule

Paste this block inside `match /databases/{database}/documents { ... }` in the
Firestore rules (Firebase Console → Firestore Database → Rules), next to the
existing `match /users/{uid}` block. Do not replace the rest of the file.
Also add it to `firestore.rules` in the native app's repo, or the next rules
deploy from there will remove it.

```
    // Medical Fight: recorded runs. Anyone signed in reads; you write only
    // your own, once, in a fixed shape. No edits, no deletes.
    match /fightRuns/{runId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null
        && request.resource.data.uid == request.auth.uid
        && request.resource.data.keys().hasOnly(['uid','nick','country','tier','qids','answers','score','createdAt'])
        && request.resource.data.nick is string && request.resource.data.nick.size() >= 2 && request.resource.data.nick.size() <= 18
        && request.resource.data.country is string && request.resource.data.country.size() == 2
        && request.resource.data.tier is int && request.resource.data.tier >= 0 && request.resource.data.tier <= 4
        && request.resource.data.qids is list && request.resource.data.qids.size() == 5
        && request.resource.data.answers is list && request.resource.data.answers.size() == 5
        && request.resource.data.score is int && request.resource.data.score >= 0 && request.resource.data.score <= 1000
        && request.resource.data.createdAt == request.time;
      allow update, delete: if false;
    }
```

For live fights (two players at the same time), add this block too:

```
    // Medical Fight: live rooms. A room is open to signed-in players; the host creates it,
    // one guest joins, each side writes only its own answers.
    match /fightRooms/{code} {
      allow read: if request.auth != null;
      allow create: if request.auth != null && request.resource.data.host.uid == request.auth.uid
        && request.resource.data.guest == null && request.resource.data.qids.size() == 5;
      // the invited player may say no
      allow update: if request.auth != null && (
        (resource.data.host.uid == request.auth.uid
          && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['state','ah']))
        || (resource.data.guest == null
          && request.resource.data.guest.uid == request.auth.uid
          && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['guest']))
        || (resource.data.guest != null && resource.data.guest.uid == request.auth.uid
          && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['ag']))
        || (resource.data.to == request.auth.uid && resource.data.guest == null
          && request.resource.data.state == 'declined'
          && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['state'])));
      allow delete: if false;
    }
```

And for "who's online":

```
    // Medical Fight: presence. Each player writes only their own entry.
    match /fightLobby/{uid} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == uid;
    }
```

Without these rules the fight still works, against the practice bot, and runs
are not saved.

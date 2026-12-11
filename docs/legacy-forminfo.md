# Legacy a la mode FORMINFO XML

The local testbed has three a la mode `FORMINFO` files:

- `output40160.xml` — `FORMNUM="216"`, a 2- to 4-unit income property form.
- `output62804.xml` — `FORMNUM="REO"`, an REO addendum.
- `output72757.xml` — `FORMNUM="1004"`, `UADVERSION="UAD Version 9/2011"`, a URAR with extra comparables.

## What the files are

They are a la mode's own XML, not MISMO. The root is:

```xml
<FORMINFO FORMNUM="1004" VENDOR="ALAMODE" UADVERSION="UAD Version 9/2011">
```

The field names are a la mode names, for example `SUBJECT/ADDR/STREET`,
`NBRHOOD/LOCATION` and `RENTSCHEDULE`. There is no public schema for this
format. The `UADVERSION` attribute on the 1004 file shows that a la mode used
the format during the UAD 2.6 period, but the document is not a MISMO 2.6 or
3.6 file.

## Are legacy systems still using it?

No public evidence shows active use for new GSE, FHA or VA submissions. The
GSEs require MISMO 2.6 or 3.6 XML. FHA EAD and VA also require MISMO. The
a la mode help pages describe the older AI Ready XML as a separate format and
list MISMO 2.6 as the delivery format. The `FORMINFO` format is tied to
a la mode's legacy desktop tools and to old archives. Some appraisers may still
have old files for records, but a new lender or AMC submission would not use
this format.

Sources:

- a la mode, "8803 - MISMO XML and AI Ready Supported Forms":
  <https://help.alamode.com/kb/guide/en/8803-mismo-xml-and-ai-ready-supported-forms-a8IMRMruRZ/Steps/4256970>
- a la mode, "8501 - Frequently Asked Questions about legacy UAD":
  <https://help.alamode.com/kb/guide/en/8501-frequently-asked-questions-about-legacy-uad-Z51SOXXE2u/Steps/4256966>
- The file headers in the local testbed.

## Does support make sense?

Not for this library's purpose. `uad.js` parses and composes UAD 2.6 and UAD
3.6, which are MISMO formats used by UCDP and EAD. A `FORMINFO` adapter would
not help a GSE, FHA or VA submission. It would also need a reverse-engineered
field map with no public specification, and the map would be tied to one
vendor's legacy tools.

Recommendation: keep `FORMINFO` out of scope. Keep the clear
`unsupported or unknown UAD format` error. If a user has a specific archive,
a separate read-only importer could map the common fields (subject address,
form number, UAD version) for review, but it should not claim UAD compliance
and it should not be part of the UAD 2.6/3.6 adapters.

## Update after 2.6 Form 1004D support

The 1004D work does not change this recommendation. Form 1004D is a MISMO 2.6
Errata 1 form (`FNM1004D` / `FNM442`), and its XML uses the standard
`VALUATION_RESPONSE` structure. The a la mode `FORMINFO` files are still a
vendor format with no public schema. Supporting 1004D does not make `FORMINFO`
a UAD format, and it does not help a UCDP or EAD submission. Keep `FORMINFO`
out of scope.

import I18n from '@/src/i18n/i18n';

const formatAge = (dateOfBirth?: Date): string => {
  if (!dateOfBirth) return I18n.t("pets.age.unknown");

  const now = new Date();
  const birth = new Date(dateOfBirth);
  const diffMs = now.getTime() - birth.getTime();
  const ageYears = Math.floor(diffMs / (1000 * 60 * 60 * 24 * 365.25));
  const ageMonths = Math.floor(
    (diffMs % (1000 * 60 * 60 * 24 * 365.25)) / (1000 * 60 * 60 * 24 * 30.44)
  );

  if (ageYears > 0) {
    return ageMonths > 0
      ? `${ageYears}${I18n.t("pets.age.yearsShort")} ${ageMonths}${I18n.t("pets.age.monthsShort")}`
      : `${ageYears} ${ageYears > 1 ? I18n.t("pets.age.yearsPlural") : I18n.t("pets.age.years")}`;
  } else if (ageMonths > 0) {
    return `${ageMonths} ${ageMonths > 1 ? I18n.t("pets.age.monthsPlural") : I18n.t("pets.age.months")}`;
  } else {
    const ageDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    return `${ageDays} ${ageDays > 1 ? I18n.t("pets.age.daysPlural") : I18n.t("pets.age.days")}`;
  }
};

export default formatAge;

/** My age today, birthday taken into account. */
export function getAge(today = new Date()): number {
  const birthday = new Date('1986-10-09')
  const age = today.getFullYear() - birthday.getFullYear()
  const months = today.getMonth() - birthday.getMonth()
  const hadBirthday =
    months > 0 || (months === 0 && today.getDate() >= birthday.getDate())
  return hadBirthday ? age : age - 1
}

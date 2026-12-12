function InfoCard(props){
   return(
      <div className="info-card">
         <h3>{props.title}</h3>
         <h2>{props.value}</h2>
      </div>
   )
}
export default InfoCard
